import { Router } from "npm:express";
import { AuthController } from "./AuthController.ts";
import { UserRepository } from "../../../models/MyDatabaseDB/User/UserRepository.ts";
import { PasswordService } from "./services/PasswordService.ts"

const rota = Router();

const controller = new AuthController(
    new UserRepository(),
    new PasswordService()
);

rota.post("/register", controller.create);

export { rota as AuthRouter };