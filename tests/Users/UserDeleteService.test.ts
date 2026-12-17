import { Types } from "mongoose";
import { assertEquals, assertRejects } from "@std/assert";
import { UserDeleteService } from "../../features/api/Users/services/UserDeleteService.ts";

const userId = "507f1f77bcf86cd799439011";
const otherUserId = "507f1f77bcf86cd799439012";

function createUser(id = userId) {
  return {
    _id: new Types.ObjectId(id),
    name: "Usuário teste",
    email: "usuario@email.com",
    password: "hash_da_senha",
    active: true,
    tasks: [],
  };
}

Deno.test("UserDeleteService - deve excluir o próprio usuário", async () => {
  const deletedUser = createUser();
  let receivedId = "";

  const repository = {
    show: () => Promise.resolve(deletedUser),
    destroy: (id: string) => {
      receivedId = id;
      return Promise.resolve(deletedUser);
    },
  };

  const service = new UserDeleteService(repository);
  const result = await service.exec(userId, userId);

  assertEquals(result.status, "success");
  assertEquals(result.status === "success" && result.user, deletedUser);
  assertEquals(receivedId, userId);
});

Deno.test("UserDeleteService - deve retornar not_found quando o usuário não existir", async () => {
  let destroyCalled = false;

  const repository = {
    show: () => Promise.resolve(null),
    destroy: () => {
      destroyCalled = true;
      return Promise.resolve(createUser());
    },
  };

  const service = new UserDeleteService(repository);
  const result = await service.exec(userId, userId);

  assertEquals(result.status, "not_found");
  assertEquals(destroyCalled, false);
});

Deno.test("UserDeleteService - deve impedir usuário de excluir outro usuário", async () => {
  let showCalled = false;
  let destroyCalled = false;

  const repository = {
    show: () => {
      showCalled = true;
      return Promise.resolve(createUser(otherUserId));
    },
    destroy: () => {
      destroyCalled = true;
      return Promise.resolve(createUser(otherUserId));
    },
  };

  const service = new UserDeleteService(repository);
  const result = await service.exec(otherUserId, userId);

  assertEquals(result.status, "forbidden");
  assertEquals(showCalled, false);
  assertEquals(destroyCalled, false);
});

Deno.test("UserDeleteService - deve propagar erro durante a consulta", async () => {
  const repository = {
    show: () => Promise.reject(new Error("Erro na consulta")),
    destroy: () => Promise.resolve(createUser()),
  };

  const service = new UserDeleteService(repository);

  await assertRejects(
    () => service.exec(userId, userId),
    Error,
    "Erro na consulta",
  );
});

Deno.test("UserDeleteService - deve propagar erro durante a exclusão", async () => {
  const repository = {
    show: () => Promise.resolve(createUser()),
    destroy: () => Promise.reject(new Error("Erro na exclusão")),
  };

  const service = new UserDeleteService(repository);

  await assertRejects(
    () => service.exec(userId, userId),
    Error,
    "Erro na exclusão",
  );
});

Deno.test("UserDeleteService - deve retornar not_found quando o repositório não excluir", async () => {
  const repository = {
    show: () => Promise.resolve(createUser()),
    destroy: () => Promise.resolve(null),
  };

  const service = new UserDeleteService(repository);
  const result = await service.exec(userId, userId);

  assertEquals(result.status, "not_found");
});
