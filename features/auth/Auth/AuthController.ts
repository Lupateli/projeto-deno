import { validateCreateUser, getCreateUserErrors } from "./AuthRules.ts";

interface ICreatedUser{
    name: string,
    email: string
}

interface IUserRepository{
    create(data: {
        name: string;
        email: string;
        password: string;
    }): Promise<ICreatedUser>;
} 

interface IPasswordService{
    hash(password: string): Promise<string>;
}

interface IAuthRequest{
    body: unknown
}

interface IAuthResponse{
    send_created(message: string, data?: unknown): void;
    send_badRequest(message: string, errors?: unknown): void;
    send_internalServerError(message: string): void;
};

export class AuthController{

    constructor(
        private repository: IUserRepository,
        private passwordService: IPasswordService
    ) {} 

    create = async (req: IAuthRequest, res: IAuthResponse) => {

        try {
            if (!validateCreateUser(req.body)){
                const errors = getCreateUserErrors(req.body);

                res.send_badRequest("Dados inválidos!", errors)
                return;
            }

            const hashedPassword = await this.passwordService.hash(req.body.password);

            const user = await this.repository.create({
                name: req.body.name,
                email: req.body.email,
                password: hashedPassword
            });
    
                res.send_created("Usuário cadastrado", {
                    name: user.name,
                    email: user.email
                });
        } catch (error) {
            console.error(error);
            res.send_internalServerError("Erro ao cadastrar usuário.");
        }
    };
    
}

