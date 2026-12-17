import { assertEquals } from "@std/assert";
import { Router } from "express";
import type { Request, Response } from "express";
import { createApp } from "../../app.ts";
import { jsonRequest, startHttpApp } from "./httpTestHelper.ts";

Deno.test("HTTP erros - recurso inexistente e erro inesperado", async (t) => {
  const taskRouter = Router();
  taskRouter.get("/api/recurso/:id", (_req: Request, res: Response) => {
    res.send_notFound("Recurso não encontrado.");
  });
  taskRouter.get("/api/erro-interno", () => {
    throw new Error("Detalhe interno sensível");
  });

  const app = createApp({
    taskRouter,
    authRouter: Router(),
    userRouter: Router(),
    disableMorgan: true,
  });
  const running = await startHttpApp(app);

  try {
    await t.step("recurso inexistente usa status 404", async () => {
      const { response, body } = await jsonRequest(
        running.baseUrl,
        "/api/recurso/123",
      );

      assertEquals(response.status, 404);
      assertEquals(
        (body as { message?: string }).message,
        "Recurso não encontrado.",
      );
    });

    await t.step("erro inesperado usa 500 sem detalhes internos", async () => {
      const { response, body } = await jsonRequest(
        running.baseUrl,
        "/api/erro-interno",
      );

      assertEquals(response.status, 500);
      assertEquals(
        (body as { message?: string }).message,
        "Erro interno do servidor.",
      );
      assertEquals(
        JSON.stringify(body).includes("Detalhe interno sensível"),
        false,
      );
    });
  } finally {
    await running.close();
  }
});
