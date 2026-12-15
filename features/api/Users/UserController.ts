
import { getUpdateUserErrors, validateUpdateUser } from "./UserRules.ts";
import { Types } from "npm:mongoose";

interface IUserIndexService {
  exec(): Promise<unknown>;
}

interface IUserShowService {
  exec(id: string): Promise<unknown | null>;
}

interface IUserUpdateService {
  exec(
    id: string,
    userId: string,
    data: {
      name?: string;
      email?: string;
      password?: string;
    },
  ): Promise<
    | { status: "success"; user: unknown }
    | { status: "not_found" }
    | { status: "forbidden" }
    | { status: "invalid_data"; errors: unknown }
    | { status: "email_already_exists" }
  >;
}

interface IUserDeleteService {
  exec(
    id: string,
    userId: string,
  ): Promise<
    | { status: "success"; user: unknown }
    | { status: "not_found" }
    | { status: "forbidden" }
  >;
}

interface IUserRequest {
  body: unknown;
  user?: string;
  params: {
    id: string;
  };
}

interface IUserResponse {
  send_ok(message: string, data?: unknown): void;
  send_created(message: string, data?: unknown): void;
  send_badRequest(message: string, errors?: unknown): void;
  send_notFound(message: string): void;
  send_internalServerError(message: string): void;
  send_forbidden(message: string): void;
}

export class UserController {
  constructor(
    private indexService: IUserIndexService,
    private showService: IUserShowService,
    private updateService: IUserUpdateService,
    private deleteService: IUserDeleteService,
  ) {}

  // GET /api/users
  index = async (_req: IUserRequest, res: IUserResponse) => {
    try {
      const users = await this.indexService.exec();

      res.send_ok("Usuários encontrados!", users);
    } catch (error) {
      console.error(error);
      res.send_internalServerError("Erro ao buscar usuários.");
    }
  };

  // PATCH /api/users/:id
  update = async (req: IUserRequest, res: IUserResponse) => {
    try {
      const { id } = req.params;

      if (!Types.ObjectId.isValid(id)) {
        res.send_badRequest("ID do usuário inválido.");
        return;
      }

      if (!validateUpdateUser(req.body)) {
        const errors = getUpdateUserErrors(req.body);

        res.send_badRequest("Dados inválidos!", errors);
        return;
      }

      if (!req.user) {
        res.send_badRequest("Usuário não autenticado.");
        return;
      }

      const body = req.body as {
        name?: string;
        email?: string;
        password?: string;
      };

      const data: {
        name?: string;
        email?: string;
        password?: string;
      } = {};

      if (body.name !== undefined) {
        data.name = body.name;
      }

      if (body.email !== undefined) {
        data.email = body.email;
      }

      if (body.password !== undefined) {
        data.password = body.password;
      }

      const result = await this.updateService.exec(id, req.user, data);

      if (result.status === "not_found") {
        res.send_notFound("Usuário não encontrado.");
        return;
      }

      if (result.status === "invalid_data") {
        res.send_badRequest("Dados inválidos!", result.errors);
        return;
      }

      if (result.status === "email_already_exists") {
        res.send_badRequest("Este e-mail já está cadastrado.");
        return;
      }

      if (result.status === "forbidden") {
        res.send_forbidden(
          "Você não tem permissão para alterar esses dados.",
        );
        return;
      }

      res.send_ok("Usuário atualizado!", result.user);
    } catch (error) {
      console.error(error);
      res.send_internalServerError("Erro ao atualizar usuário.");
    }
  };

  // GET /api/users/:id
  show = async (req: IUserRequest, res: IUserResponse) => {
    try {
      const { id } = req.params;

      if (!Types.ObjectId.isValid(id)) {
        res.send_badRequest("ID do usuário inválido.");
        return;
      }

      const user = await this.showService.exec(id);

      if (!user) {
        res.send_notFound("Usuário não encontrado.");
        return;
      }

      res.send_ok("Usuário encontrado!", user);
    } catch (error) {
      console.error(error);
      res.send_internalServerError("Erro ao buscar usuário.");
    }
  };

  // DELETE /api/users/:id
  destroy = async (req: IUserRequest, res: IUserResponse) => {
    try {
      const { id } = req.params;

      if (!Types.ObjectId.isValid(id)) {
        res.send_badRequest("ID do usuário inválido.");
        return;
      }

      if (!req.user) {
        res.send_badRequest("Usuário não autenticado.");
        return;
      }

      const result = await this.deleteService.exec(id, req.user);

      if (result.status === "not_found") {
        res.send_notFound("Usuário não encontrado.");
        return;
      }

      if (result.status === "forbidden") {
        res.send_forbidden(
          "Você não tem permissão para excluir esse usuário.",
        );
        return;
      }

      res.send_ok("Usuário excluído com sucesso.", result.user);
    } catch (error) {
      console.error(error);
      res.send_internalServerError("Erro ao excluir usuário.");
    }
  };
}
