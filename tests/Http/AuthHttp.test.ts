import { assertEquals } from "@std/assert";
import { Router } from "express";
import type { Request, Response } from "express";
import { SignJWT } from "jose";
import { createApp } from "../../app.ts";
import { AuthController } from "../../features/auth/Auth/AuthController.ts";
import { AuthMiddleware } from "../../features/auth/middleware/AuthMiddleware.ts";
import { jsonRequest, startHttpApp } from "./httpTestHelper.ts";

const testSecret = "segredo-http-autenticacao-123456789";
const userId = "507f1f77bcf86cd799439011";

function createAuthRouter() {
  const router = Router();
  const activeUser = {
    id: userId,
    name: "Usuário Teste",
    email: "usuario@email.com",
    password: "hash-da-senha",
    active: true,
  };

  let duplicateEmail = false;

  const repository = {
    create: (data: {
      name: string;
      email: string;
      password: string;
    }) => {
      if (duplicateEmail) {
        return Promise.reject(new Error("E-mail duplicado"));
      }
      return Promise.resolve({
        name: data.name,
        email: data.email,
      });
    },
    findByEmail: (email: string) => {
      if (email === "inexistente@email.com") {
        return Promise.resolve(null);
      }
      if (email === "inativo@email.com") {
        return Promise.resolve({ ...activeUser, active: false });
      }
      return Promise.resolve(activeUser);
    },
  };

  const passwordService = {
    hash: (password: string) => Promise.resolve(`hash:${password}`),
    compare: (password: string) =>
      Promise.resolve(password === "senha123"),
  };

  const tokenService = {
    generate: () => Promise.resolve("token-http-valido"),
  };

  const controller = new AuthController(
    repository,
    passwordService,
    tokenService,
  );

  router.post("/register", controller.create);
  router.post("/login", controller.login);

  return {
    router,
    setDuplicateEmail(value: boolean) {
      duplicateEmail = value;
    },
  };
}

async function createToken(
  subject: string,
  secret = testSecret,
  expiration = "1h",
) {
  return await new SignJWT({ sub: subject })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(expiration)
    .sign(new TextEncoder().encode(secret));
}

Deno.test("HTTP Auth - cadastro, login e dados inválidos", async (t) => {
  const previousSecret = Deno.env.get("JWT_SECRET");
  Deno.env.set("JWT_SECRET", testSecret);

  try {
    await t.step("cadastra usuário com dados válidos", async () => {
      const auth = createAuthRouter();
      const app = createApp({
        authRouter: auth.router,
        taskRouter: Router(),
        userRouter: Router(),
        disableMorgan: true,
      });
      const running = await startHttpApp(app);

      try {
        const { response, body } = await jsonRequest(
          running.baseUrl,
          "/auth/register",
          {
            method: "POST",
            body: JSON.stringify({
              name: "Usuário Teste",
              email: "usuario@email.com",
              password: "senha123",
            }),
          },
        );

        assertEquals(response.status, 201);
        assertEquals(
          (body as { data?: unknown }).data &&
            JSON.stringify((body as { data: unknown }).data).includes(
              "password",
            ),
          false,
        );
      } finally {
        await running.close();
      }
    });

    await t.step("rejeita cadastro com campos ausentes", async () => {
      const auth = createAuthRouter();
      const app = createApp({
        authRouter: auth.router,
        taskRouter: Router(),
        userRouter: Router(),
        disableMorgan: true,
      });
      const running = await startHttpApp(app);

      try {
        const { response } = await jsonRequest(
          running.baseUrl,
          "/auth/register",
          {
            method: "POST",
            body: JSON.stringify({ name: "Usuário" }),
          },
        );
        assertEquals(response.status, 400);
      } finally {
        await running.close();
      }
    });

    await t.step("rejeita e-mail inválido", async () => {
      const auth = createAuthRouter();
      const app = createApp({
        authRouter: auth.router,
        taskRouter: Router(),
        userRouter: Router(),
        disableMorgan: true,
      });
      const running = await startHttpApp(app);

      try {
        const { response } = await jsonRequest(
          running.baseUrl,
          "/auth/register",
          {
            method: "POST",
            body: JSON.stringify({
              name: "Usuário",
              email: "email-invalido",
              password: "senha123",
            }),
          },
        );
        assertEquals(response.status, 400);
      } finally {
        await running.close();
      }
    });

    await t.step("rejeita senha inválida", async () => {
      const auth = createAuthRouter();
      const app = createApp({
        authRouter: auth.router,
        taskRouter: Router(),
        userRouter: Router(),
        disableMorgan: true,
      });
      const running = await startHttpApp(app);

      try {
        const { response } = await jsonRequest(
          running.baseUrl,
          "/auth/register",
          {
            method: "POST",
            body: JSON.stringify({
              name: "Usuário",
              email: "usuario@email.com",
              password: "123",
            }),
          },
        );
        assertEquals(response.status, 400);
      } finally {
        await running.close();
      }
    });

    await t.step("realiza login válido", async () => {
      const auth = createAuthRouter();
      const app = createApp({
        authRouter: auth.router,
        taskRouter: Router(),
        userRouter: Router(),
        disableMorgan: true,
      });
      const running = await startHttpApp(app);

      try {
        const { response, body } = await jsonRequest(
          running.baseUrl,
          "/auth/login",
          {
            method: "POST",
            body: JSON.stringify({
              email: "usuario@email.com",
              password: "senha123",
            }),
          },
        );

        assertEquals(response.status, 200);
        assertEquals(
          typeof (body as { data?: { token?: unknown } }).data?.token,
          "string",
        );
        assertEquals(
          JSON.stringify(body).includes("hash-da-senha"),
          false,
        );
      } finally {
        await running.close();
      }
    });

    await t.step("rejeita senha incorreta", async () => {
      const auth = createAuthRouter();
      const app = createApp({
        authRouter: auth.router,
        taskRouter: Router(),
        userRouter: Router(),
        disableMorgan: true,
      });
      const running = await startHttpApp(app);

      try {
        const { response } = await jsonRequest(
          running.baseUrl,
          "/auth/login",
          {
            method: "POST",
            body: JSON.stringify({
              email: "usuario@email.com",
              password: "senha-incorreta",
            }),
          },
        );
        assertEquals(response.status, 400);
      } finally {
        await running.close();
      }
    });

    await t.step("rejeita e-mail inexistente", async () => {
      const auth = createAuthRouter();
      const app = createApp({
        authRouter: auth.router,
        taskRouter: Router(),
        userRouter: Router(),
        disableMorgan: true,
      });
      const running = await startHttpApp(app);

      try {
        const { response } = await jsonRequest(
          running.baseUrl,
          "/auth/login",
          {
            method: "POST",
            body: JSON.stringify({
              email: "inexistente@email.com",
              password: "senha123",
            }),
          },
        );
        assertEquals(response.status, 400);
      } finally {
        await running.close();
      }
    });

    await t.step("rejeita usuário inativo", async () => {
      const auth = createAuthRouter();
      const app = createApp({
        authRouter: auth.router,
        taskRouter: Router(),
        userRouter: Router(),
        disableMorgan: true,
      });
      const running = await startHttpApp(app);

      try {
        const { response } = await jsonRequest(
          running.baseUrl,
          "/auth/login",
          {
            method: "POST",
            body: JSON.stringify({
              email: "inativo@email.com",
              password: "senha123",
            }),
          },
        );
        assertEquals(response.status, 400);
      } finally {
        await running.close();
      }
    });

    await t.step("rejeita login com campos inválidos", async () => {
      const auth = createAuthRouter();
      const app = createApp({
        authRouter: auth.router,
        taskRouter: Router(),
        userRouter: Router(),
        disableMorgan: true,
      });
      const running = await startHttpApp(app);

      try {
        const { response } = await jsonRequest(
          running.baseUrl,
          "/auth/login",
          {
            method: "POST",
            body: JSON.stringify({ email: "email-invalido" }),
          },
        );
        assertEquals(response.status, 400);
      } finally {
        await running.close();
      }
    });
  } finally {
    if (previousSecret === undefined) {
      Deno.env.delete("JWT_SECRET");
    } else {
      Deno.env.set("JWT_SECRET", previousSecret);
    }
  }
});

Deno.test("HTTP JWT - proteção Bearer das rotas", async (t) => {
  const previousSecret = Deno.env.get("JWT_SECRET");
  Deno.env.set("JWT_SECRET", testSecret);

  try {
    const router = Router();
    router.get(
      "/api/protegida",
      AuthMiddleware,
      (_req: Request, res: Response) => {
      res.send_ok("Acesso permitido.");
      },
    );

    const app = createApp({
      taskRouter: router,
      authRouter: Router(),
      userRouter: Router(),
      disableMorgan: true,
    });
    const running = await startHttpApp(app);

    try {
      await t.step("rejeita sem Authorization", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          "/api/protegida",
        );
        assertEquals(response.status, 401);
      });

      await t.step("rejeita Authorization sem Bearer", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          "/api/protegida",
          { headers: { Authorization: "Basic abc" } },
        );
        assertEquals(response.status, 401);
      });

      await t.step("rejeita Bearer vazio", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          "/api/protegida",
          { headers: { Authorization: "Bearer " } },
        );
        assertEquals(response.status, 401);
      });

      await t.step("rejeita token inválido", async () => {
        const { response } = await jsonRequest(
          running.baseUrl,
          "/api/protegida",
          { headers: { Authorization: "Bearer token.invalido" } },
        );
        assertEquals(response.status, 401);
      });

      await t.step("rejeita token expirado", async () => {
        const token = await createToken(userId, testSecret, "-1s");
        const { response } = await jsonRequest(
          running.baseUrl,
          "/api/protegida",
          { headers: { Authorization: `Bearer ${token}` } },
        );
        assertEquals(response.status, 401);
      });

      await t.step("rejeita token assinado com outro segredo", async () => {
        const token = await createToken(
          userId,
          "segredo-outro-http-123456789",
        );
        const { response } = await jsonRequest(
          running.baseUrl,
          "/api/protegida",
          { headers: { Authorization: `Bearer ${token}` } },
        );
        assertEquals(response.status, 401);
      });

      await t.step("aceita token válido", async () => {
        const token = await createToken(userId);
        const { response, body } = await jsonRequest(
          running.baseUrl,
          "/api/protegida",
          { headers: { Authorization: `Bearer ${token}` } },
        );
        assertEquals(response.status, 200);
        assertEquals(
          (body as { message?: string }).message,
          "Acesso permitido.",
        );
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
