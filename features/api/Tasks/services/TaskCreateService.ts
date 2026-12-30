import { TaskRepository } from "../../../../models/MyDatabaseDB/Task/TaskRepository.ts";
import { UserRepository } from "../../../../models/MyDatabaseDB/User/UserRepository.ts";
import type { ClientSession, HydratedDocument, Types } from "mongoose";
import mongoose from "mongoose";
import type { ITask } from "../../../../models/MyDatabaseDB/Task/ITask.ts";

export class TaskCreateService {
  constructor(
    private taskRepository: {
      create(
        data: ITask,
        session?: ClientSession,
      ): Promise<HydratedDocument<ITask> | null>;
    } = new TaskRepository(),
    private userRepository: {
      addTask(
        userId: Types.ObjectId,
        taskId: Types.ObjectId,
        session?: ClientSession,
      ): Promise<unknown>;
    } = new UserRepository(),
    private createSession: () => Promise<ClientSession> =
      () => mongoose.startSession(),
  ) {}

  async exec(data: {
    title: string;
    description?: string | null;
    status: "pending" | "completed";
    priority: "low" | "medium" | "high";
    owner: Types.ObjectId;
    responsible: Types.ObjectId;
    contributors: Types.ObjectId[];
  }) {
    const session = await this.createSession();

    let task: HydratedDocument<ITask> | null = null;

    try {
      await session.withTransaction(async () => {
        // 1. Criar tarefa
        task = await this.taskRepository.create(data, session);
        if (!task) {
          throw new Error("Tarefa não existe");
        }
        // 2. Atualizar usuário
        const user = await this.userRepository.addTask(
          data.owner,
          task._id,
          session,
        );
        if (!user) {
          throw new Error("Usuário não esta ativo ou não existe");
        }
      });
      return task;
    } finally {
      await session.endSession();
    }
  }
}
