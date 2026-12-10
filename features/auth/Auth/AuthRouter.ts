import { Router } from "npm:express";
import { AuthController } from "./AuthController.ts";
import { UserRepository } from "../../../models/MyDatabaseDB/User/UserRepository.ts";
import { PasswordService } from "./services/PasswordService.ts"
import { TokenService } from "./services/TokenService.ts"

const rota = Router();

const controller = new AuthController(
    new UserRepository(),
    new PasswordService(),
    new TokenService()
);

rota.post("/register", controller.create);
rota.post("/login", controller.login);

export { rota as AuthRouter };