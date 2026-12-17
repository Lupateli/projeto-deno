import { assertEquals } from "@std/assert";
import { Router } from "express";
import { createApp } from "../../app.ts";
import { jsonRequest, startHttpApp } from "./httpTestHelper.ts";

Deno.test("HTTP CORS - origem permitida, origem negada e preflight", async (t) => {
  const app = createApp({
    corsOrigin: "http://localhost:5173",
    taskRouter: Router(),
    authRouter: Router(),
    userRouter: Router(),
    disableMorgan: true,
  });
  const running = await startHttpApp(app);

  try {
    await t.step("permite origem configurada", async () => {
      const { response } = await jsonRequest(
        running.baseUrl,
        "/auth/login",
        {
          headers: { Origin: "http://localhost:5173" },
        },
      );

      assertEquals(
        response.headers.get("Access-Control-Allow-Origin"),
        "http://localhost:5173",
      );
    });

    await t.step("não permite origem não configurada", async () => {
      const { response } = await jsonRequest(
        running.baseUrl,
        "/auth/login",
        {
          headers: { Origin: "https://origem-maliciosa.example" },
        },
      );

      assertEquals(
        response.headers.get("Access-Control-Allow-Origin"),
        null,
      );
    });

    await t.step("responde ao preflight OPTIONS", async () => {
      const { response } = await jsonRequest(
        running.baseUrl,
        "/api/tasks",
        {
          method: "OPTIONS",
          headers: {
            Origin: "http://localhost:5173",
            "Access-Control-Request-Method": "PATCH",
            "Access-Control-Request-Headers": "Authorization, Content-Type",
          },
        },
      );

      assertEquals(response.status, 204);
      const allowedHeaders =
        response.headers.get("Access-Control-Allow-Headers") ?? "";
      assertEquals(allowedHeaders.includes("Authorization"), true);
      assertEquals(allowedHeaders.includes("Content-Type"), true);
      assertEquals(
        response.headers.get("Access-Control-Allow-Methods"),
        "GET,POST,PATCH,DELETE,OPTIONS",
      );
    });
  } finally {
    await running.close();
  }
});
