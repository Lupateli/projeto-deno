import type { NextFunction, Request, Response } from "express";
import { TokenService } from "../Auth/services/TokenService.ts";

export interface IAuthRequest extends Request {
  user?: string;
}

export const AuthMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return next(
      res.err_unauthorized("Token não informado ou inválido."),
    );
  }

  const token = authorization.slice(7);
  const service = new TokenService();

  try {
    const payload = await service.verify(token);

    (req as IAuthRequest).user = payload.sub;
    return next();
  } catch {
    return next(
      res.err_unauthorized("Token inválido ou expirado."),
    );
  }
};
