import { validateCreateUser, getCreateUserErrors, validateLogin, getLoginErrors } from "./AuthRules.ts";

interface ICreatedUser{
    name: string,
    email: string
}

interface IFoundUser {
    id: string;
    name: string;
    email: string;
    password: string;
    active: boolean;
}

interface IUserRepository{
    create(data: {
        name: string;
        email: string;
        password: string;
    }): Promise<ICreatedUser>;
    findByEmail(email: string): Promise<IFoundUser | null>;
} 

interface ITokenService{
    generate(userId: string): Promise<string>;
}

interface IPasswordService{
    hash(password: string): Promise<string>;
    compare(password: string, hash: string): Promise<boolean>;
}

interface IAuthRequest{
    body: unknown
}

interface IAuthResponse{
    send_created(message: string, data?: unknown): void;
    send_ok(message: string, data?: unknown): void;
    send_badRequest(message: string, errors?: unknown): void;
    send_internalServerError(message: string): void;
};

export class AuthController{

    constructor(
        private repository: IUserRepository,
        private passwordService: IPasswordService,
        private tokenService: ITokenService
    ) {}
    
    login = async (req:IAuthRequest , res:IAuthResponse) =>{

        try{
            if(!validateLogin(req.body)){
                const errors = getLoginErrors(req.body)
                res.send_badRequest("Dados inválidos!", errors)
                return
            }

            const user = await this.repository.findByEmail(req.body.email);
            if (!user || !user.active) {
                // Responder com erro de autenticação
                res.send_badRequest("Email ou senha inválidos.")
                return;
            }

            const passwordMatch = await this.passwordService.compare(
                req.body.password,
                user.password
            );
            if(!passwordMatch){
                res.send_badRequest("Email ou senha inválidos.");
                return;
            }
            
            const token =  await this.tokenService.generate(user.id.toString())

            res.send_ok("Login feito com sucesso", {
                    name: user.name,
                    token: token
                });

        }catch (error) {
            console.error(error);
            res.send_internalServerError("Falha pra fazer login.");
        }
    }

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

