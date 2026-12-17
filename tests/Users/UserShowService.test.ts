import { Types } from "mongoose";
import { assertEquals, assertRejects } from "@std/assert";
import { UserShowService } from "../../features/api/Users/services/UserShowService.ts";
import { UserRepository } from "../../models/MyDatabaseDB/User/UserRepository.ts";

const userId = "507f1f77bcf86cd799439011";

Deno.test("UserShowService - deve consultar usuário existente", async () => {
  const user = {
    _id: new Types.ObjectId(userId),
    name: "Usuário teste",
    email: "usuario@email.com",
    active: true,
  };

  let receivedId = "";
  const repository = {
    show: (id: string) => {
      receivedId = id;
      return Promise.resolve(user);
    },
  };

  const service = new UserShowService(
    repository as unknown as UserRepository,
  );
  const result = await service.exec(userId);

  assertEquals(result as unknown as typeof user, user);
  assertEquals(receivedId, userId);
});

Deno.test("UserShowService - deve retornar null para usuário inexistente", async () => {
  const repository = {
    show: () => Promise.resolve(null),
  };

  const service = new UserShowService(
    repository as unknown as UserRepository,
  );
  const result = await service.exec(userId);

  assertEquals(result, null);
});

Deno.test("UserShowService - deve propagar erro durante a consulta", async () => {
  const repository = {
    show: () => Promise.reject(new Error("Erro ao consultar usuário")),
  };

  const service = new UserShowService(
    repository as unknown as UserRepository,
  );

  await assertRejects(
    () => service.exec(userId),
    Error,
    "Erro ao consultar usuário",
  );
});
