import type { Request, Response } from "npm:express";

import { validateCreateTask } from "./TaskRules.ts";


interface ITaskRepository {
    index(): Promise<unknown>;
}

interface ITaskCreateService {
    exec(data:{
        title: string;
        description?: string | null;
        completed: boolean;
    }): Promise<unknown>;
}
// Metodos adicionais disponibilizados pelo responser.
type APIResponse = Response & {
    send_ok(message: string, data?: unknown): Response;
    send_created(message: string, data?: unknown): Response;
    send_badRequest(message: string, errors?: unknown): Response;
    send_notFound(message: string): Response;
    send_internalServerError(message: string): Response;
};

export class TaskController {

    constructor(
        private repository: ITaskRepository,
        private createService: ITaskCreateService
    ) {}


    // GET /api/tasks
    index = async (_req: Request, response: Response) => {
        const res = response as APIResponse;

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
    create = async (req: Request, response: Response) => {
        const res = response as APIResponse;

        //executar um trecho de código monitorando possíveis erros.
        try {

            // Validar os dados recebidos na requisição
            const errors = validateCreateTask(req.body);

            // Se houver erros de validação, retornar uma resposta de erro
            if (errors) {
                res.send_badRequest("Dados inválidos!", errors);
                return;
            }

            const task = await this.createService.exec({
                title: req.body.title,
                description: req.body.description ?? null,
                completed: false
            });

            res.send_created("Tarefa criada!", task);
        } catch (error) {
            console.error(error);
            res.send_internalServerError("Erro ao criar tarefa.");
        }
    };

}
