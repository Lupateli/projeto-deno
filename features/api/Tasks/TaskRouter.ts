import { Router } from "npm:express";
import { TaskController } from "./TaskController.ts";
import { TaskRepository } from "../../../models/MyDatabaseDB/Task/TaskRepository.ts";
import { TaskCreateService } from "./services/TaskCreateService.ts";
import { AuthMiddleware } from "../../auth/middleware/AuthMiddleware.ts";

const rota = Router();

const controller = new TaskController(
    new TaskRepository(),
    new TaskCreateService()
);


// Listar tarefas
rota.get("/api/tasks", AuthMiddleware, controller.index);

// Buscar tarefa por ID
rota.get("/api/tasks/:id", AuthMiddleware, controller.show);

// Criar tarefa
rota.post("/api/tasks", AuthMiddleware, controller.create);

// Atualizar tarefa
// rota.put("/api/tasks/:id", AuthMiddleware, controller.update);

// // Excluir tarefa
// rota.delete("/api/tasks/:id", AuthMiddleware, controller.destroy);

export { rota as TaskRouter };
