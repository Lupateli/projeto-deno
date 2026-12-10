import express from "npm:express";
import morgan from "npm:morgan";
import responser from "npm:responser";
import cors from "npm:cors";
import type { RequestHandler } from "npm:express";

import { connectDatabase } from "./config/database.ts";
import { TaskRouter } from "./features/api/Tasks/TaskRouter.ts";
import { AuthRouter } from "./features/auth/Auth/AuthRouter.ts";

const app = express();
const responserMiddleware = (responser as unknown as {
    default: RequestHandler;
}).default;

// Middlewares
app.use(morgan("dev"));
app.use(cors());
app.use(express.json());
app.use(responserMiddleware);

// Rotas
app.use(TaskRouter);
app.use("/auth", AuthRouter);

// Inicialização
await connectDatabase();

const PORT = Number(Deno.env.get("PORT") ?? 8000);

app.listen(PORT, () => {
    console.log(`Servidor iniciado na porta ${PORT}`);
});
