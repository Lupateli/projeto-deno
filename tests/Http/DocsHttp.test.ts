import { assertEquals } from "@std/assert";
import { Router } from "express";
import { createApp } from "../../app.ts";
import { jsonRequest, startHttpApp } from "./httpTestHelper.ts";

Deno.test("HTTP documentação - Swagger UI e OpenAPI", async (t) => {
  const app = createApp({
    taskRouter: Router(),
    authRouter: Router(),
    userRouter: Router(),
    disableMorgan: true,
  });
  const running = await startHttpApp(app);

  try {
    await t.step("serve a interface Swagger UI", async () => {
      const response = await fetch(`${running.baseUrl}/api-docs`);
      const body = await response.text();

      assertEquals(response.status, 200);
      assertEquals(body.includes("SwaggerUIBundle"), true);
      assertEquals(body.includes("/openapi.yaml"), true);
    });

    await t.step("serve a especificação OpenAPI", async () => {
      const { response, body } = await jsonRequest(
        running.baseUrl,
        "/openapi.yaml",
      );

      assertEquals(response.status, 200);
      assertEquals(
        response.headers.get("Content-Type")?.includes("application/yaml"),
        true,
      );
      assertEquals(
        typeof body === "string" && body.includes("openapi: 3.1.0"),
        true,
      );
    });
  } finally {
    await running.close();
  }
});
