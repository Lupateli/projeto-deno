import type { Request, Response, NextFunction } from "npm:express";
import { TokenService } from "../Auth/services/TokenService.ts"

interface IAuthRequest extends Request {
    user?: string;
}

export const AuthMiddleware = async (req: IAuthRequest, res: Response, next: NextFunction) =>{

    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Token não informado ou inválido."
        });
    }

    const token = authorization.slice(7);
    
    const servico = new TokenService()
    try{
        
        const payload = await servico.verify(token)

        req.user = payload.sub;
        
        next()

    }catch{
        return res.status(401).json({
            message: "Token inválido ou expirado."
        });
    }
    
}