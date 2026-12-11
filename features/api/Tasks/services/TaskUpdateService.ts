import { TaskRepository } from "../../../../models/MyDatabaseDB/Task/TaskRepository.ts";
import type { ITask } from "../../../../models/MyDatabaseDB/Task/ITask.ts";
import type { Types } from "npm:mongoose";

export class TaskUpdateService {

    private taskRepository = new TaskRepository();

    async exec(
        id: string,
        data: {
            title?: string;
            description?: string | null;
            status?: "pending" | "completed";
            responsible?: Types.ObjectId;
            contributors?: Types.ObjectId[];
        }
    ) {
        
        // Atualizar a tarefa no banco de dados
        const task = await this.taskRepository.update(id, data);

        // Verificar se a tarefa existe
        if (!task) {
            return null;
        }

        return task;
    }
}