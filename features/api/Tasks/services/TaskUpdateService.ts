
import { TaskRepository } from "../../../../models/MyDatabaseDB/Task/TaskRepository.ts";
import type { ITask } from "../../../../models/MyDatabaseDB/Task/ITask.ts";
import type { Types } from "npm:mongoose";

// Contrato do repositório utilizado pelo Service
interface ITaskUpdateRepository {
    show(id: string): Promise<ITask | null>;

    update(id: string, data: Partial<ITask>): Promise<unknown>;
}

// Possíveis resultados da atualização
type UpdateTaskResult =
    | { status: "success"; task: unknown }
    | { status: "not_found" }
    | { status: "forbidden" };

export class TaskUpdateService {
    constructor(
        private taskRepository: ITaskUpdateRepository = new TaskRepository()
    ) {}

    async exec(
        id: string,
        userId: string,
        data: {
            title?: string;
            description?: string | null;
            status?: "pending" | "completed";
            responsible?: Types.ObjectId;
            contributors?: Types.ObjectId[];
        }
    ): Promise<UpdateTaskResult> {

        // Busca a tarefa antes de atualizar
        const task = await this.taskRepository.show(id);

        if (!task) {
            return { status: "not_found" };
        }

        // Identifica o papel do usuário na tarefa
        const isOwner = task.owner.toString() === userId;

        const isResponsible = task.responsible.toString() === userId;

        const isContributor = task.contributors.some(
            contributor => contributor.toString() === userId
        );

        // Define quais campos o usuário pode alterar
        let allowedFields: string[] = [];

        if (isOwner) {
            allowedFields = [
                "title",
                "description",
                "status",
                "responsible",
                "contributors"
            ];
        } else if (isResponsible) {
            allowedFields = [
                "title",
                "description",
                "status",
                "contributors"
            ];
        } else if (isContributor) {
            allowedFields = ["description"];
        }

        // Identifica os campos enviados na requisição
        const requestedFields = Object.keys(data);

        // Verifica se algum campo não é permitido
        const hasUnauthorizedField = requestedFields.some(
            field => !allowedFields.includes(field)
        );

        if (hasUnauthorizedField) {
            return { status: "forbidden" };
        }

        // Atualiza somente depois de validar as permissões
        const updatedTask = await this.taskRepository.update(id, data);

        if (!updatedTask) {
            return { status: "not_found" };
        }

        return {
            status: "success",
            task: updatedTask
        };
    }
}
