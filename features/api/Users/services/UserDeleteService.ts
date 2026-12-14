import { UserRepository } from "../../../../models/MyDatabaseDB/User/UserRepository.ts";
import type { IUser } from "../../../../models/MyDatabaseDB/User/IUser.ts";

interface IUserDeleteRepository {
  show(id: string): Promise<IUser | null>;
  destroy(id: string): Promise<unknown>;
}

type DeleteUserResult =
  | { status: "success"; user: unknown }
  | { status: "not_found" }
  | { status: "forbidden" };

export class UserDeleteService {
  constructor(
    private userRepository: IUserDeleteRepository = new UserRepository(),
  ) {}

  async exec(
    id: string,
    userId: string,
  ): Promise<DeleteUserResult> {
    // O usuário só pode excluir a própria conta.
    if (id !== userId) {
      return { status: "forbidden" };
    }

    // Verifica se a conta existe.
    const user = await this.userRepository.show(id);

    if (!user) {
      return { status: "not_found" };
    }

    // Exclui a própria conta.
    const deletedUser = await this.userRepository.destroy(id);

    if (!deletedUser) {
      return { status: "not_found" };
    }

    return {
      status: "success",
      user: deletedUser,
    };
  }
}
