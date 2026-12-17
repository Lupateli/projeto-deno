import { assertEquals, assertRejects } from "@std/assert";
import { SignJWT } from "jose";
import { TokenService } from "../../features/auth/Auth/services/TokenService.ts";

const secret = "segredo-teste-jwt-123456789";
const userId = "507f1f77bcf86cd799439011";

Deno.test("TokenService - testes de geração e validação JWT", async (t) => {
  const previousSecret = Deno.env.get("JWT_SECRET");

  try {
    await t.step("Deve gerar um token para usuário válido", async () => {
      Deno.env.set("JWT_SECRET", secret);

      const service = new TokenService();
      const token = await service.generate(userId);

      assertEquals(typeof token, "string");
      assertEquals(token.split(".").length, 3);
    });

    await t.step("Deve verificar um token válido", async () => {
      Deno.env.set("JWT_SECRET", secret);

      const service = new TokenService();
      const token = await service.generate(userId);
      const payload = await service.verify(token);

      assertEquals(payload.sub, userId);
    });

    await t.step("Deve rejeitar um token inválido", async () => {
      Deno.env.set("JWT_SECRET", secret);

      const service = new TokenService();

      await assertRejects(
        () => service.verify("token.invalido"),
      );
    });

    await t.step("Deve rejeitar um token expirado", async () => {
      Deno.env.set("JWT_SECRET", secret);

      const key = new TextEncoder().encode(secret);

      const expiredToken = await new SignJWT({
        sub: userId,
      })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("-1s")
        .sign(key);

      const service = new TokenService();

      await assertRejects(
        () => service.verify(expiredToken),
      );
    });

    await t.step("Deve rejeitar token sem subject válido", async () => {
      Deno.env.set("JWT_SECRET", secret);

      const key = new TextEncoder().encode(secret);

      const tokenWithoutSubject = await new SignJWT({})
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("1h")
        .sign(key);

      const service = new TokenService();

      await assertRejects(
        () => service.verify(tokenWithoutSubject),
      );
    });

    await t.step("Deve rejeitar geração quando JWT_SECRET não estiver configurado", async () => {
      Deno.env.delete("JWT_SECRET");

      const service = new TokenService();

      await assertRejects(
        () => service.generate(userId),
        Error,
        "JWT_SECRET",
      );
    });

    await t.step("Deve rejeitar verificação quando JWT_SECRET não estiver configurado", async () => {
      Deno.env.delete("JWT_SECRET");

      const service = new TokenService();

      await assertRejects(
        () => service.verify("token.invalido"),
        Error,
        "JWT_SECRET",
      );
    });
  } finally {
    if (previousSecret === undefined) {
      Deno.env.delete("JWT_SECRET");
    } else {
      Deno.env.set("JWT_SECRET", previousSecret);
    }
  }
});
