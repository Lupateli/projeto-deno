import { TaskRepository } from "../../../../models/MyDatabaseDB/Task/TaskRepository.ts";

export class TaskCreateService {

    private repository = new TaskRepository();

    async exec(data: {
        title: string;
        description?: string | null;
        completed: boolean;
    }) {
        return await this.repository.create(data);
    }
}
