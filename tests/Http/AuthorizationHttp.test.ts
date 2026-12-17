import { assertEquals } from "@std/assert";
import { Router } from "express";
import { SignJWT } from "jose";
import { Types } from "mongoose";
import { createApp } from "../../app.ts";
import { AuthMiddleware } from "../../features/auth/middleware/AuthMiddleware.ts";
import { TaskController } from "../../features/api/Tasks/TaskController.ts";
import { UserController } from "../../features/api/Users/UserController.ts";
import { jsonRequest, startHttpApp } from "./httpTestHelper.ts";

const testSecret = "segredo-http-autorizacao-123456789";
const ownerId = "507f1f77bcf86cd799439011";
const otherUserId = "507f1f77bcf86cd799439012";
const taskId = "507f1f77bcf86cd799439013";

async function createToken(subject: string) {
  return await new SignJWT({ sub: subject })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(testSecret));
}

Deno.test("HTTP autorização - tarefas", async (t) => {
  const previousSecret = Deno.env.get("JWT_SECRET");
  Deno.env.set("JWT_SECRET", testSecret);

  try {
    const task = {
      title: "Tarefa teste",
      description: "Descrição",
      status: "pending",
      owner: new Types.ObjectId(ownerId),
      responsible: new Types.ObjectId(ownerId),
      contributors: [],
    };

    const taskRouter = Router();
    const controller = new TaskController(
      {
        exec: () => Promise.resolve([task]),
      },
      {
        exec: (id: string, userId: string) =>
          Promise.resolve(
            id === taskId && userId === ownerId ? task : null,
          ),
      },
      {
        exec: () => Promise.resolve(task),
      },
      {
        exec: (id: string, userId: string, data: unknown) =>
          Promise.resolve(
            id === taskId && userId === ownerId
              ? { status: "success" as const, task: { ...task, data } }
              : { status: "forbidden" as const },
          ),
      },
      {
        exec: (id: string, userId: string) =>
          Promise.resolve(
            id === taskId && userId === ownerId
              ? { status: "success" as const, task }
              : { status: "forbidden" as const },
          ),
      },
    );

    taskRouter.get("/api/tasks/:id", AuthMiddleware, controller.show);
    taskRouter.patch("/api/tasks/:id", AuthMiddleware, controller.update);
    taskRouter.delete(
      "/api/tasks/:id",
      AuthMiddleware,
      controller.destroy,
    );

    const app = createApp({
      taskRouter,
      authRouter: Router(),
      userRouter: Router(),
      disableMorgan: true,
    });
    const running = await startHttpApp(app);

    try {
      const ownerToken = await createToken(ownerId);
      const otherToken = await createToken(otherUserId);

      await t.step("owner consulta sua tarefa", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          `/api/tasks/${taskId}`,
          { headers: { Authorization: `Bearer ${ownerToken}` } },
        );
        assertEquals(response.status, 200);
      });

      await t.step("usuário não relacionado não consulta a tarefa", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          `/api/tasks/${taskId}`,
          { headers: { Authorization: `Bearer ${otherToken}` } },
        );
        assertEquals(response.status, 404);
      });

      await t.step("owner atualiza sua tarefa", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          `/api/tasks/${taskId}`,
          {
            method: "PATCH",
            headers: { Authorization: `Bearer ${ownerToken}` },
            body: JSON.stringify({ title: "Título atualizado" }),
          },
        );
        assertEquals(response.status, 200);
      });

      await t.step("usuário não autorizado não atualiza tarefa alheia", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          `/api/tasks/${taskId}`,
          {
            method: "PATCH",
            headers: { Authorization: `Bearer ${otherToken}` },
            body: JSON.stringify({ title: "Título alheio" }),
          },
        );
        assertEquals(response.status, 403);
      });

      await t.step("owner exclui sua tarefa", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          `/api/tasks/${taskId}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${ownerToken}` },
          },
        );
        assertEquals(response.status, 200);
      });

      await t.step("usuário não autorizado não exclui tarefa alheia", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          `/api/tasks/${taskId}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${otherToken}` },
          },
        );
        assertEquals(response.status, 403);
      });
    } finally {
      await running.close();
    }
  } finally {
    if (previousSecret === undefined) {
      Deno.env.delete("JWT_SECRET");
    } else {
      Deno.env.set("JWT_SECRET", previousSecret);
    }
  }
});

Deno.test("HTTP autorização - usuários", async (t) => {
  const previousSecret = Deno.env.get("JWT_SECRET");
  Deno.env.set("JWT_SECRET", testSecret);

  try {
    const userRouter = Router();
    const user = {
      _id: new Types.ObjectId(ownerId),
      name: "Usuário",
      email: "usuario@email.com",
      active: true,
    };

    const controller = new UserController(
      {
        exec: () => Promise.resolve([user]),
      },
      {
        exec: (id: string) =>
          Promise.resolve(id === ownerId ? user : null),
      },
      {
        exec: (id: string, userId: string, data: unknown) =>
          Promise.resolve(
            id === userId
              ? {
                status: "success" as const,
                user: { ...user, ...data as object },
              }
              : { status: "forbidden" as const },
          ),
      },
      {
        exec: (id: string, userId: string) =>
          Promise.resolve(
            id === userId
              ? { status: "success" as const, user }
              : { status: "forbidden" as const },
          ),
      },
    );

    userRouter.patch("/api/users/:id", AuthMiddleware, controller.update);
    userRouter.delete(
      "/api/users/:id",
      AuthMiddleware,
      controller.destroy,
    );
    userRouter.get("/api/users/:id", AuthMiddleware, controller.show);

    const app = createApp({
      taskRouter: Router(),
      authRouter: Router(),
      userRouter,
      disableMorgan: true,
    });
    const running = await startHttpApp(app);

    try {
      const ownerToken = await createToken(ownerId);
      const otherToken = await createToken(otherUserId);

      await t.step("usuário atualiza a própria conta", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          `/api/users/${ownerId}`,
          {
            method: "PATCH",
            headers: { Authorization: `Bearer ${ownerToken}` },
            body: JSON.stringify({ name: "Nome atualizado" }),
          },
        );
        assertEquals(response.status, 200);
      });

      await t.step("usuário não atualiza outra conta", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          `/api/users/${ownerId}`,
          {
            method: "PATCH",
            headers: { Authorization: `Bearer ${otherToken}` },
            body: JSON.stringify({ name: "Nome alheio" }),
          },
        );
        assertEquals(response.status, 403);
      });

      await t.step("usuário exclui a própria conta", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          `/api/users/${ownerId}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${ownerToken}` },
          },
        );
        assertEquals(response.status, 200);
      });

      await t.step("usuário não exclui outra conta", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          `/api/users/${ownerId}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${otherToken}` },
          },
        );
        assertEquals(response.status, 403);
      });

      await t.step("consulta de usuário segue a regra atual", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          `/api/users/${ownerId}`,
          { headers: { Authorization: `Bearer ${otherToken}` } },
        );
        assertEquals(response.status, 200);
      });
    } finally {
      await running.close();
    }
  } finally {
    if (previousSecret === undefined) {
      Deno.env.delete("JWT_SECRET");
    } else {
      Deno.env.set("JWT_SECRET", previousSecret);
    }
  }
});
