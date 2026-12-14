import { UserRepository } from "../../../../models/MyDatabaseDB/User/UserRepository.ts";

export class UserIndexService {

    constructor(
        private userRepository: UserRepository = new UserRepository()
    ) {}

    async exec() {
        const users = await this.userRepository.index();

        return users;
    }
}