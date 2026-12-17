import { assertEquals } from "@std/assert";
import { SignJWT } from "jose";
import type { NextFunction, Request, Response } from "express";

import {
  AuthMiddleware,
  type IAuthRequest,
} from "../../features/auth/middleware/AuthMiddleware.ts";

const secret = "segredo-teste-middleware-123456789";
const userId = "507f1f77bcf86cd799439011";

interface ITestSetup {
  req: Request;
  res: Response;
  next: NextFunction;
  state: {
    nextCalled: boolean;
    receivedError: unknown;
    unauthorizedCalled: boolean;
    unauthorizedMessage: string;
  };
}

function createSetup(authorization?: string): ITestSetup {
  const state = {
    nextCalled: false,
    receivedError: undefined as unknown,
    unauthorizedCalled: false,
    unauthorizedMessage: "",
  };

  const req = {
    headers: authorization === undefined
      ? {}
      : { authorization },
  } as Request;

  const res = {
    err_unauthorized: (message: string) => {
      state.unauthorizedCalled = true;
      state.unauthorizedMessage = message;

      return new Error(message);
    },
  } as unknown as Response;

  const next = ((error?: unknown) => {
    state.nextCalled = true;
    state.receivedError = error;
  }) as NextFunction;

  return { req, res, next, state };
}

async function createToken(
  subject: string,
  expiration = "1h",
): Promise<string> {
  const key = new TextEncoder().encode(secret);

  return await new SignJWT({ sub: subject })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(expiration)
    .sign(key);
}

Deno.test("AuthMiddleware - testes de autenticação", async (t) => {
  const previousSecret = Deno.env.get("JWT_SECRET");

  try {
    Deno.env.set("JWT_SECRET", secret);

    await t.step("Deve rejeitar requisição sem Authorization", async () => {
      const { req, res, next, state } = createSetup();

      await AuthMiddleware(req, res, next);

      assertEquals(state.nextCalled, true);
      assertEquals(state.unauthorizedCalled, true);
      assertEquals(state.receivedError instanceof Error, true);
    });

    await t.step("Deve rejeitar Authorization sem Bearer", async () => {
      const { req, res, next, state } = createSetup("Basic token");

      await AuthMiddleware(req, res, next);

      assertEquals(state.nextCalled, true);
      assertEquals(state.unauthorizedCalled, true);
      assertEquals(state.receivedError instanceof Error, true);
    });

    await t.step("Deve rejeitar token inválido", async () => {
      const { req, res, next, state } = createSetup(
        "Bearer token.invalido",
      );

      await AuthMiddleware(req, res, next);

      assertEquals(state.nextCalled, true);
      assertEquals(state.unauthorizedCalled, true);
      assertEquals(state.unauthorizedMessage, "Token inválido ou expirado.");
      assertEquals(state.receivedError instanceof Error, true);
    });

    await t.step("Deve rejeitar token expirado", async () => {
      const token = await createToken(userId, "-1s");

      const { req, res, next, state } = createSetup(
        `Bearer ${token}`,
      );

      await AuthMiddleware(req, res, next);

      assertEquals(state.nextCalled, true);
      assertEquals(state.unauthorizedCalled, true);
      assertEquals(state.receivedError instanceof Error, true);
    });

    await t.step("Deve aceitar token válido", async () => {
      const token = await createToken(userId);

      const { req, res, next, state } = createSetup(
        `Bearer ${token}`,
      );

      await AuthMiddleware(req, res, next);

      assertEquals(state.nextCalled, true);
      assertEquals(state.unauthorizedCalled, false);
      assertEquals(state.receivedError, undefined);
      assertEquals((req as IAuthRequest).user, userId);
    });

    await t.step("Deve rejeitar token assinado com outro segredo", async () => {
      const otherSecret = new TextEncoder().encode(
        "outro-segredo-teste-123456789",
      );

      const token = await new SignJWT({ sub: userId })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("1h")
        .sign(otherSecret);

      const { req, res, next, state } = createSetup(
        `Bearer ${token}`,
      );

      await AuthMiddleware(req, res, next);

      assertEquals(state.nextCalled, true);
      assertEquals(state.unauthorizedCalled, true);
      assertEquals(state.receivedError instanceof Error, true);
    });
  } finally {
    if (previousSecret === undefined) {
      Deno.env.delete("JWT_SECRET");
    } else {
      Deno.env.set("JWT_SECRET", previousSecret);
    }
  }
});
