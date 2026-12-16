import { TaskRepository } from "../../../../models/MyDatabaseDB/Task/TaskRepository.ts";

export class TaskShowService {
  constructor(
    private taskRepository: TaskRepository = new TaskRepository(),
  ) {}

  async exec(id: string, userId: string) {
    const task = await this.taskRepository.showForUser(id, userId);
    return task;
  }
}
