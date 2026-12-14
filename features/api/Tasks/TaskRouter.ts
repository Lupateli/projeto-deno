import { Router } from "npm:express";
import { TaskController } from "./TaskController.ts";
import { TaskIndexService } from "./services/TaskIndexService.ts";
import { TaskShowService } from "./services/TaskShowService.ts";
import { TaskCreateService } from "./services/TaskCreateService.ts";
import { TaskUpdateService } from "./services/TaskUpdateService.ts";
import { TaskDeleteService } from "./services/TaskDeleteService.ts";
import { AuthMiddleware } from "../../auth/middleware/AuthMiddleware.ts";

const rota = Router();

const controller = new TaskController(
  new TaskIndexService(),
  new TaskShowService(),
  new TaskCreateService(),
  new TaskUpdateService(),
  new TaskDeleteService(),
);

// Listar tarefas
rota.get("/api/tasks", AuthMiddleware, controller.index);

// Buscar tarefa por ID
rota.get("/api/tasks/:id", AuthMiddleware, controller.show);

// Criar tarefa
rota.post("/api/tasks", AuthMiddleware, controller.create);

// Atualizar tarefa
rota.patch("/api/tasks/:id", AuthMiddleware, controller.update);

// Excluir tarefa
rota.delete("/api/tasks/:id", AuthMiddleware, controller.destroy);

export { rota as TaskRouter };
