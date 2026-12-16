import { TaskRepository } from "../../../../models/MyDatabaseDB/Task/TaskRepository.ts";

export class TaskIndexService {
  constructor(
    private taskRepository: TaskRepository = new TaskRepository(),
  ) {}

  async exec(userId: string) {
    const tasks = await this.taskRepository.index(userId);
    return tasks;
  }
}
