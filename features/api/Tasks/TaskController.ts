import { validateCreateTask, getCreateTaskErrors } from "./TaskRules.ts";
import { Types } from "npm:mongoose";

interface ITaskRepository {
    index(): Promise<unknown>;
}

interface ITaskCreateService {
    exec(data:{
        title: string;
        description?: string | null;
        status: "pending" | "completed";
        responsible: Types.ObjectId;
        contributors: Types.ObjectId[];
    }): Promise<unknown>;
}
interface ITaskUpdateService {
    exec(data:{
        title?: string;
        description?: string | null;
        status?: "pending" | "completed";
        responsible?: Types.ObjectId;
        contributors?: Types.ObjectId[];
    }): Promise<unknown>;
}

interface ITaskRequest {
     body : unknown;
    //{
    //     title: string;
    //     description?: string | null;
    //     status: "pending" | "completed";
    //     owner: Types.ObjectId;
    //     responsible: Types.ObjectId;
    //     contributors: Types.ObjectId[];
    // }
}

interface ITaskResponse  {
    send_ok(message: string, data?: unknown): void;
    send_created(message: string, data?: unknown): void;
    send_badRequest(message: string, errors?: unknown): void;
    send_notFound(message: string): void;
    send_internalServerError(message: string): void;
};


export class TaskController {

    constructor(
        private repository: ITaskRepository,
        private createService: ITaskCreateService
    ) {}


    // GET /api/tasks
    index = async (_req: ITaskRequest, res: ITaskResponse) => {

        //executar um trecho de código monitorando possíveis erros.
        try {
            
            // Buscar todas as tarefas no banco de dados
            const tasks = await this.repository.index();

            res.send_ok("Tarefas encontradas!", tasks);
        } catch (error) {
            console.error(error);
            res.send_internalServerError("Erro ao buscar tarefas.");
        }
    };


    // POST /api/tasks
    create = async (req: ITaskRequest, res: ITaskResponse) => {

        //executar um trecho de código monitorando possíveis erros.
        try {

            // Valida os dados recebidos na requisição
            // Se houver erros de validação, retornar uma resposta de erro
            if (!validateCreateTask(req.body)){
                const errors = getCreateTaskErrors(req.body);

                res.send_badRequest("Dados inválidos!", errors)
                return;
            }

            const task = await this.createService.exec({
                title: req.body.title,
                description: req.body.description ?? null,
                status: req.body.status,
                responsible: new Types.ObjectId(req.body.responsible),
                contributors: req.body.contributors.map((id) => new Types.ObjectId(id))
            });

            res.send_created("Tarefa criada!", task);
        } catch (error) {
            console.error(error);
            res.send_internalServerError("Erro ao criar tarefa.");
        }
    };

    //PUT /api/tasks/:id
    update = async (req: ITaskUpdateService, res: ITaskResponse) => {

        // try {

        //     // Valida os dados recebidos na requisição
        //     // Se houver erros de validação, retornar uma resposta de erro
        //     if (!validateCreateTask(req.body)){
        //         const errors = getCreateTaskErrors(req.body);

        //         res.send_badRequest("Dados inválidos!", errors)
        //         return;
        //     }

        //     const task = await this.createService.exec({
        //         title: req.body.title,
        //         description: req.body.description ?? null,
        //         status: req.body.status,
        //         responsible: new Types.ObjectId(req.body.responsible),
        //         contributors: req.body.contributors.map((id) => new Types.ObjectId(id))
        //     });

        //     res.send_created("Tarefa alterada!", task);
        // } catch (error) {
        //     console.error(error);
        //     res.send_internalServerError("Erro ao criar tarefa.");
        // }
    };

}
