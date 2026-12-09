import { validateCreateUser, getCreateUserErrors } from "./AuthRules.ts";

interface IUserRepository{
    create(data: {
        name: string;
        email: string;
        password: string;
    }): Promise<unknown>;
} 

interface IPasswordService{
    hash(password: string): Promise<string>;
}

export class AuthController{

    constructor(
        private repository: IUserRepository,
        private createService: IPasswordService
    ) {} 
    
}

