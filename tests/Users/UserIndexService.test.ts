import { Types } from "mongoose";
import { assertEquals, assertRejects } from "@std/assert";
import { UserIndexService } from "../../features/api/Users/services/UserIndexService.ts";
import { UserRepository } from "../../models/MyDatabaseDB/User/UserRepository.ts";

Deno.test("UserIndexService - deve listar usuários", async () => {
  const users = [
    {
      _id: new Types.ObjectId("507f1f77bcf86cd799439011"),
      name: "Usuário 1",
      email: "usuario1@email.com",
      password: "hash_1",
      active: true,
      tasks: [],
    },
  ];

  let indexCalled = false;
  const repository = {
    index: () => {
      indexCalled = true;
      return Promise.resolve(users);
    },
  };

  const service = new UserIndexService(
    repository as unknown as UserRepository,
  );
  const result = await service.exec();

  assertEquals(result as unknown as typeof users, users);
  assertEquals(indexCalled, true);
});

Deno.test("UserIndexService - deve retornar lista vazia", async () => {
  const repository = {
    index: () => Promise.resolve([]),
  };

  const service = new UserIndexService(
    repository as unknown as UserRepository,
  );
  const result = await service.exec();

  assertEquals(result as unknown as unknown[], []);
});

Deno.test("UserIndexService - deve propagar erro durante a consulta", async () => {
  const repository = {
    index: () => Promise.reject(new Error("Erro ao listar usuários")),
  };

  const service = new UserIndexService(
    repository as unknown as UserRepository,
  );

  await assertRejects(
    () => service.exec(),
    Error,
    "Erro ao listar usuários",
  );
});
