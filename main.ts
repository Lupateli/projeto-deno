import express from "express";
import morgan from "morgan";
import responser from "responser";
import throwlhosModule from "throwlhos";
import cors from "cors";
import type {
  ErrorRequestHandler,
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import { connectDatabase } from "./config/database.ts";
import { TaskRouter } from "./features/api/Tasks/TaskRouter.ts";
import { AuthRouter } from "./features/auth/Auth/AuthRouter.ts";
import { UserRouter } from "./features/api/Users/UserRouter.ts";

const app = express();

const responserMiddleware = (responser as unknown as {
  default: RequestHandler;
}).default;

const throwlhos = throwlhosModule.default;

// Middlewares
app.use(morgan("dev"));
app.use(cors());
// app.use(cors({
//   origin: "http://localhost:5173",
//   methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
//   allowedHeaders: ["Content-Type", "Authorization"],
// }));
app.use(express.json());
app.use(responserMiddleware);
app.use(throwlhos.middleware);

// Rotas
app.use(TaskRouter);
app.use("/auth", AuthRouter);
app.use(UserRouter);

// Tratamento centralizado de erros
function isObject(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (res.headersSent) {
    return next(error);
  }

  const errorData = isObject(error) ? error : {};

  const validCode =
    typeof errorData.code === "number" &&
    Number.isInteger(errorData.code) &&
    errorData.code >= 400 &&
    errorData.code <= 599;

  const code = validCode ? errorData.code as number : 500;

  const status =
    validCode && typeof errorData.status === "string"
      ? errorData.status
      : "INTERNAL_SERVER_ERROR";

  const message =
    validCode && typeof errorData.message === "string"
      ? errorData.message
      : "Erro interno do servidor.";

  const responseBody: Record<string, unknown> = {
    code,
    status,
    message,
    success: false,
  };

  if (validCode && errorData.errors !== undefined) {
    responseBody.errors = errorData.errors;
  }

  res.status(code).json(responseBody);
};

// Deve ser o último middleware
app.use(errorHandler);

// Inicialização
await connectDatabase();

const PORT = Number(Deno.env.get("PORT") ?? 8000);

app.listen(PORT, () => {
  console.log(`Servidor iniciado na porta ${PORT}`);
});