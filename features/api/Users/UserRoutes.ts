import { Router } from "npm:express";
import { UserController } from "./UserController.ts";
import { UserIndexService } from "./services/UserIndexService.ts";
import { UserShowService } from "./services/UserShowService.ts";
import { UserUpdateService } from "./services/UserUpdateService.ts";
import { UserDeleteService } from "./services/UserDeleteService.ts";
import { AuthMiddleware } from "../../auth/middleware/AuthMiddleware.ts";

const rota = Router();

const controller = new UserController(
  new UserRepository(),
  new UserCreateService(),
  new UserUpdateService(),
  new UserDeleteService(),
  new UserIndexService(),
  new UserShowService(),
  new UserCreateService(),
  new UserUpdateService(),
  new UserDeleteService(),
);

// Listar usuarios
rota.get("/api/users", AuthMiddleware, controller.index);

// Buscar usuario por ID
rota.get("/api/users/:id", AuthMiddleware, controller.show);

// Atualizar usuario
rota.patch("/api/users/:id", AuthMiddleware, controller.update);

// Excluir usuario
rota.delete("/api/users/:id", AuthMiddleware, controller.destroy);

export { rota as UserRouter };
