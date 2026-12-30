import {
  getCreateTaskErrors,
  getUpdateTaskErrors,
  validateCreateTask,
  validateUpdateTask,
} from "./TaskRules.ts";

import { Types } from "mongoose";

interface ITaskIndexService {
  exec(userId: string): Promise<unknown>;
}

interface ITaskShowService {
  exec(id: string, userId: string): Promise<unknown | null>;
}

interface ITaskCreateService {
  exec(data: {
    title: string;
    description?: string | null;
    status: "pending" | "completed";
    priority?: "low" | "medium" | "high";
    responsible: Types.ObjectId;
    contributors: Types.ObjectId[];
    owner: Types.ObjectId;
  }): Promise<unknown>;
}

interface ITaskUpdateService {
  exec(
    id: string,
    userId: string,
    data: {
      title?: string;
      description?: string | null;
      status?: "pending" | "completed";
      priority?: "low" | "medium" | "high";
      responsible?: Types.ObjectId;
      contributors?: Types.ObjectId[];
    },
  ): Promise<
    | { status: "success"; task: unknown }
    | { status: "not_found" }
    | { status: "forbidden" }
  >;
}

interface ITaskDeleteService {
  exec(
    id: string,
    userId: string,
  ): Promise<
    | { status: "success"; task: unknown }
    | { status: "not_found" }
    | { status: "forbidden" }
  >;
}

interface ITaskRequest {
  body: unknown;
  user?: string;
  params: {
    id: string;
  };
}

interface ITaskResponse {
  send_ok(message: string, data?: unknown): void;
  send_created(message: string, data?: unknown): void;
  send_badRequest(message: string, errors?: unknown): void;
  send_notFound(message: string): void;
  send_internalServerError(message: string): void;
  send_forbidden(message: string): void;
}

export class TaskController {
  constructor(
    private indexService: ITaskIndexService,
    private showService: ITaskShowService,
    private createService: ITaskCreateService,
    private updateService: ITaskUpdateService,
    private deleteService: ITaskDeleteService,
  ) {}

  // GET /api/tasks
  index = async (req: ITaskRequest, res: ITaskResponse) => {
    try {
      if (!req.user) {
        res.send_badRequest("Usuário não autenticado.");
        return;
      }

      const tasks = await this.indexService.exec(req.user);

      res.send_ok("Tarefas encontradas!", tasks);
    } catch (error) {
      console.error(error);
      res.send_internalServerError("Erro ao buscar tarefas.");
    }
  };

  // POST /api/tasks
  create = async (req: ITaskRequest, res: ITaskResponse) => {
    try {
      // Validar os dados recebidos
      if (!validateCreateTask(req.body)) {
        const errors = getCreateTaskErrors(req.body);

        res.send_badRequest("Dados inválidos!", errors);
        return;
      }

      // Verificar autenticação
      if (!req.user) {
        res.send_badRequest("Usuário não autenticado.");
        return;
      }

      // Executar criação através do Service
      const task = await this.createService.exec({
        title: req.body.title,
        description: req.body.description ?? null,
        status: req.body.status,
        priority: req.body.priority,
        responsible: new Types.ObjectId(req.body.responsible),
        contributors: req.body.contributors.map(
          (id) => new Types.ObjectId(id),
        ),
        owner: new Types.ObjectId(req.user),
      });

      res.send_created("Tarefa criada!", task);
    } catch (error) {
      console.error(error);
      res.send_internalServerError("Erro ao criar tarefa.");
    }
  };

  // PATCH /api/tasks/:id
  update = async (req: ITaskRequest, res: ITaskResponse) => {
    try {
      // Recuperar e validar o ID
      const { id } = req.params;

      if (!Types.ObjectId.isValid(id)) {
        res.send_badRequest("ID da tarefa inválido.");
        return;
      }

      if (!validateUpdateTask(req.body)) {
        const errors = getUpdateTaskErrors(req.body);

        res.send_badRequest("Dados inválidos!", errors);
        return;
      }

      if (!req.user) {
        res.send_badRequest("Usuário não autenticado.");
        return;
      }

      // Preparar os dados para atualização
      const data: {
        title?: string;
        description?: string | null;
        status?: "pending" | "completed";
        priority?: "low" | "medium" | "high";
        responsible?: Types.ObjectId;
        contributors?: Types.ObjectId[];
      } = {};

      if (req.body.title !== undefined) {
        data.title = req.body.title;
      }

      if (req.body.description !== undefined) {
        data.description = req.body.description;
      }

      if (req.body.status !== undefined) {
        data.status = req.body.status;
      }

      if (req.body.priority !== undefined) {
        data.priority = req.body.priority;
      }

      if (req.body.responsible !== undefined) {
        data.responsible = new Types.ObjectId(req.body.responsible);
      }

      if (req.body.contributors !== undefined) {
        data.contributors = req.body.contributors.map(
          (contributor) => new Types.ObjectId(contributor),
        );
      }

      // Executar atualização através do Service
      const result = await this.updateService.exec(
        id,
        req.user,
        data,
      );

      // Verificar se a tarefa existe
      if (result.status === "not_found") {
        res.send_notFound("Tarefa não encontrada.");
        return;
      }

      if (result.status === "forbidden") {
        res.send_forbidden("Você não tem permissão para alterar esses campos.");
        return;
      }

      res.send_ok("Tarefa atualizada!", result.task);
    } catch (error) {
      console.error(error);
      res.send_internalServerError("Erro ao atualizar tarefa.");
    }
  };

  // GET /api/tasks/:id
  show = async (req: ITaskRequest, res: ITaskResponse) => {
    try {
      const { id } = req.params;

      // console.log("ID recebido:", id);
      // console.log("ID válido:", Types.ObjectId.isValid(id));
      // console.log("Usuário recebido:", req.user);

      if (!Types.ObjectId.isValid(id)) {
        res.send_badRequest("ID da tarefa inválido.");
        return;
      }

      if (!req.user) {
        res.send_badRequest("Usuário não autenticado.");
        return;
      }

      const task = await this.showService.exec(id, req.user);

      // Verificar se a tarefa existe
      if (!task) {
        res.send_notFound("Tarefa não encontrada.");
        return;
      }

      res.send_ok("Tarefa encontrada!", task);
    } catch (error) {
      console.error(error);
      res.send_internalServerError("Erro ao buscar tarefa.");
    }
  };

  destroy = async (req: ITaskRequest, res: ITaskResponse) => {
    try {
      const { id } = req.params;

      if (!Types.ObjectId.isValid(id)) {
        res.send_badRequest("ID da tarefa inválido.");
        return;
      }

      if (!req.user) {
        res.send_badRequest("Usuário não autenticado.");
        return;
      }

      const result = await this.deleteService.exec(id, req.user);

      // Verificar se a tarefa existe
      if (result.status === "not_found") {
        res.send_notFound("Tarefa não encontrada.");
        return;
      }

      if (result.status === "forbidden") {
        res.send_forbidden("Você não tem permissão para excluir essa tarefa.");
        return;
      }

      res.send_ok("Tarefa excluída com sucesso.", result.task);
    } catch (error) {
      console.error(error);
      res.send_internalServerError("Erro ao excluir tarefa.");
    }
  };
}
