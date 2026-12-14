import { UserRepository } from "../../../../models/MyDatabaseDB/User/UserRepository.ts";

export class UserShowService {
  constructor(
    private userRepository: UserRepository = new UserRepository(),
  ) {}

  async exec(id: string) {
    const user = await this.userRepository.show(id);
    return user;
  }
}
