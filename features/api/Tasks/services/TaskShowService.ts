import { TaskRepository } from "../../../../models/MyDatabaseDB/Task/TaskRepository.ts";

export class TaskShowService {
    constructor(
        private taskRepository: TaskRepository = new TaskRepository()
    ) {}

    async exec(id: string) {
        const task = await this.taskRepository.show(id);
        return task;
    }
}