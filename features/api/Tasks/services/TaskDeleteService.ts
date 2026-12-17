import { TaskRepository } from "../../../../models/MyDatabaseDB/Task/TaskRepository.ts";
import { UserRepository } from "../../../../models/MyDatabaseDB/User/UserRepository.ts";
import type { ClientSession, Types } from "mongoose";
import mongoose from "mongoose";

interface ITaskForDelete {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
}

interface ITaskDeleteRepository {
  show(id: string, userId: string): Promise<ITaskForDelete | null>;
  destroy(id: string, session?: ClientSession): Promise<unknown>;
}

interface IUserTaskRepository {
  removeTask(
    userId: Types.ObjectId,
    taskId: Types.ObjectId,
    session?: ClientSession,
  ): Promise<unknown>;
}

type DeleteTaskResult =
  | { status: "success"; task: unknown }
  | { status: "not_found" }
  | { status: "forbidden" };

export class TaskDeleteService {
  constructor(
    private taskRepository: ITaskDeleteRepository = new TaskRepository(),
    private userRepository: IUserTaskRepository = new UserRepository(),
    private createSession: () => Promise<ClientSession> =
      () => mongoose.startSession(),
  ) {}

  async exec(
    id: string,
    userId: string,
  ): Promise<DeleteTaskResult> {
    const task = await this.taskRepository.show(id, userId);

    if (!task) {
      return { status: "not_found" };
    }

    const isOwner = task.owner.toString() === userId;

    if (!isOwner) {
      return { status: "forbidden" };
    }

    const session = await this.createSession();

    let deletedTask: unknown = null;

    try {
      await session.withTransaction(async () => {
        // Exclui a tarefa dentro da transação.
        deletedTask = await this.taskRepository.destroy(
          id,
          session,
        );

        if (!deletedTask) {
          throw new Error("Não foi possível excluir a tarefa.");
        }

        // Remove a referência da tarefa do proprietário.
        const user = await this.userRepository.removeTask(
          task.owner,
          task._id,
          session,
        );

        if (!user) {
          throw new Error(
            "Não foi possível atualizar o usuário proprietário.",
          );
        }
      });

      return {
        status: "success",
        task: deletedTask,
      };
    } finally {
      await session.endSession();
    }
  }
}
