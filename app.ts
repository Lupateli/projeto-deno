import express from "express";
import morgan from "morgan";
import responser from "responser";
import throwlhosModule from "throwlhos";
import cors from "cors";
import type {
  ErrorRequestHandler,
  NextFunction,
  Request,
  RequestHandler,
  Response,
  Router,
} from "express";

import { TaskRouter } from "./features/api/Tasks/TaskRouter.ts";
import { AuthRouter } from "./features/auth/Auth/AuthRouter.ts";
import { UserRouter } from "./features/api/Users/UserRouter.ts";

export interface ICreateAppOptions {
  taskRouter?: Router;
  authRouter?: Router;
  userRouter?: Router;
  corsOrigin?: string;
  disableMorgan?: boolean;
}

const swaggerHtml = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Projeto Deno - API Documentation</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css">
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.ui = SwaggerUIBundle({
        url: "/openapi.yaml",
        dom_id: "#swagger-ui",
        deepLinking: true,
      });
    </script>
  </body>
</html>`;

function isObject(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getCorsOptions(corsOrigin?: string) {
  const configuredOrigin = corsOrigin ??
    Deno.env.get("CORS_ORIGIN") ??
    "";

  const allowedOrigins = configuredOrigin
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  return {
    origin: (
      origin: string | undefined,
      callback: (error: Error | null, allow?: boolean) => void,
    ) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (allowedOrigins.includes("*")) {
        callback(null, true);
        return;
      }

      callback(null, allowedOrigins.includes(origin));
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  };
}

export function createApp(options: ICreateAppOptions = {}) {
  const app = express();

  const responserMiddleware = (responser as unknown as {
    default: RequestHandler;
  }).default;

  const throwlhos = throwlhosModule.default;

  if (!options.disableMorgan) {
    app.use(morgan("dev"));
  }

  app.use(cors(getCorsOptions(options.corsOrigin)));
  app.use(express.json());
  app.use(responserMiddleware);
  app.use(throwlhos.middleware);

  app.get("/openapi.yaml", async (_req: Request, res: Response) => {
    try {
      const spec = await Deno.readTextFile(
        new URL("./docs/openapi.yaml", import.meta.url),
      );
      res.type("application/yaml").send(spec);
    } catch {
      res.status(404).json({
        code: 404,
        status: "NOT_FOUND",
        message: "Especificação OpenAPI não encontrada.",
        success: false,
      });
    }
  });

  app.get("/api-docs", (_req: Request, res: Response) => {
    res.type("html").send(swaggerHtml);
  });

  app.use(options.taskRouter ?? TaskRouter);
  app.use("/auth", options.authRouter ?? AuthRouter);
  app.use(options.userRouter ?? UserRouter);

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

  app.use(errorHandler);

  return app;
}
