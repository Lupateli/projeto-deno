import { TaskRepository } from "../../../../models/MyDatabaseDB/Task/TaskRepository.ts";
import type { ITask } from "../../../../models/MyDatabaseDB/Task/ITask.ts";

interface ITaskDeleteRepository {
  show(id: string, userId: string): Promise<ITask | null>;
  destroy(id: string): Promise<unknown>;
}

// Possíveis resultados da exclusão
type DeleteTaskResult =
  | { status: "success"; task: unknown }
  | { status: "not_found" }
  | { status: "forbidden" };

export class TaskDeleteService {
  constructor(
    private taskRepository: ITaskDeleteRepository = new TaskRepository(),
  ) {}

  async exec(
    id: string,
    userId: string,
  ): Promise<DeleteTaskResult> {
    // Busca a tarefa antes de deletar
    const task = await this.taskRepository.show(id, userId);

    if (!task) {
      return { status: "not_found" };
    }

    // Identifica o papel do usuário na tarefa
    const isOwner = task.owner.toString() === userId;

    if (!isOwner) {
      return { status: "forbidden" };
    }

    // Deletar somente depois de validar as permissões
    const deletedTask = await this.taskRepository.destroy(id);

    if (!deletedTask) {
      return { status: "not_found" };
    }

    return {
      status: "success",
      task: deletedTask,
    };
  }
}
