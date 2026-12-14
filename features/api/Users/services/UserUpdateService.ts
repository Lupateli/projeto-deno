import {
  validateUpdateUser,
  getUpdateUserErrors,
} from "../UserRules.ts";

import { PasswordService } from "../../../auth/Auth/services/PasswordService.ts";
import { UserRepository } from "../../../../models/MyDatabaseDB/User/UserRepository.ts";
import type { IUser } from "../../../../models/MyDatabaseDB/User/IUser.ts";

// Métodos necessários do Repository.
interface IUserUpdateRepository {
  show(id: string): Promise<IUser | null>;
  update(id: string, data: Partial<IUser>): Promise<unknown | null>;
  findByEmail(email: string): Promise<IUser | null>;
}

// Dados que podem ser atualizados.
interface IUserUpdateData {
  name?: string;
  email?: string;
  password?: string;
}

// Possíveis resultados da atualização.
type UpdateUserResult =
  | { status: "success"; user: unknown }
  | { status: "not_found" }
  | { status: "forbidden" }
  | { status: "invalid_data"; errors: unknown }
  | { status: "email_already_exists" };

export class UserUpdateService {
  constructor(
    private userRepository: IUserUpdateRepository = new UserRepository(),
    private passwordService: PasswordService = new PasswordService(),
  ) {}

  async exec(
    id: string,
    userId: string,
    data: IUserUpdateData,
  ): Promise<UpdateUserResult> {

    if (id !== userId) {
      return { status: "forbidden" };
    }

    // Verifica se o usuário existe.
    const user = await this.userRepository.show(id);

    if (!user) {
      return { status: "not_found" };
    }

    // Valida os dados recebidos.
    if (!validateUpdateUser(data)) {
      return {
        status: "invalid_data",
        errors: getUpdateUserErrors(data),
      };
    }

    // Verifica se o email já pertence a outro usuário.
    if (data.email) {
      const existingUser = await this.userRepository.findByEmail(data.email);

      if (existingUser && existingUser._id.toString() !== id) {
        return { status: "email_already_exists" };
      }
    }

    const updateData = { ...data };

    // Gera o hash caso uma nova senha tenha sido enviada.
    if (updateData.password) {
      updateData.password = await this.passwordService.hash(
        updateData.password,
      );
    }

    const updatedUser = await this.userRepository.update(id, updateData);

    if (!updatedUser) {
      return { status: "not_found" };
    }

    return {
      status: "success",
      user: updatedUser,
    };
  }
}
