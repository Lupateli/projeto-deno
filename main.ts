import express from "express";
import morgan from "morgan";
import responser from "responser";
import cors from "cors";
import type { RequestHandler } from "express";

import { connectDatabase } from "./config/database.ts";
import { TaskRouter } from "./features/api/Tasks/TaskRouter.ts";
import { AuthRouter } from "./features/auth/Auth/AuthRouter.ts";
import { UserRouter } from "./features/api/Users/UserRouter.ts";

const app = express();
const responserMiddleware = (responser as unknown as {
  default: RequestHandler;
}).default;

// Middlewares
app.use(morgan("dev"));
// app.use(cors({
//   origin: "http://localhost:5173",
//   methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
//   allowedHeaders: ["Content-Type", "Authorization"],
// }));
app.use(cors());
app.use(express.json());
app.use(responserMiddleware);

// Rotas
app.use(TaskRouter);
app.use("/auth", AuthRouter);
app.use(UserRouter);

// Inicialização
await connectDatabase();

const PORT = Number(Deno.env.get("PORT") ?? 8000);

app.listen(PORT, () => {
  console.log(`Servidor iniciado na porta ${PORT}`);
});
