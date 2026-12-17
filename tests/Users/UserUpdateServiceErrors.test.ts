import { Types } from "mongoose";
import { assertRejects } from "@std/assert";
import { UserUpdateService } from "../../features/api/Users/services/UserUpdateService.ts";

const userId = "507f1f77bcf86cd799439011";

function createUser() {
  return {
    _id: new Types.ObjectId(userId),
    name: "Nome antigo",
    email: "teste@email.com",
    password: "hash_da_senha",
    active: true,
    tasks: [],
  };
}

function createPasswordService() {
  return {
    hash: (password: string) => Promise.resolve(`hashed_${password}`),
    compare: () => Promise.resolve(true),
  };
}

Deno.test("UserUpdateService - deve propagar erro ao consultar usuário", async () => {
  const repository = {
    show: () => Promise.reject(new Error("Erro ao consultar usuário")),
    findByEmail: () => Promise.resolve(null),
    update: () => Promise.resolve(createUser()),
  };

  const service = new UserUpdateService(
    repository,
    createPasswordService(),
  );

  await assertRejects(
    () => service.exec(userId, userId, { name: "Novo nome" }),
    Error,
    "Erro ao consultar usuário",
  );
});

Deno.test("UserUpdateService - deve propagar erro ao buscar e-mail existente", async () => {
  const repository = {
    show: () => Promise.resolve(createUser()),
    findByEmail: () =>
      Promise.reject(new Error("Erro ao buscar e-mail")),
    update: () => Promise.resolve(createUser()),
  };

  const service = new UserUpdateService(
    repository,
    createPasswordService(),
  );

  await assertRejects(
    () =>
      service.exec(userId, userId, {
        email: "novo@email.com",
      }),
    Error,
    "Erro ao buscar e-mail",
  );
});

Deno.test("UserUpdateService - deve propagar erro ao atualizar usuário", async () => {
  const repository = {
    show: () => Promise.resolve(createUser()),
    findByEmail: () => Promise.resolve(null),
    update: () => Promise.reject(new Error("Erro ao atualizar usuário")),
  };

  const service = new UserUpdateService(
    repository,
    createPasswordService(),
  );

  await assertRejects(
    () => service.exec(userId, userId, { name: "Novo nome" }),
    Error,
    "Erro ao atualizar usuário",
  );
});

Deno.test("UserUpdateService - deve propagar erro ao gerar hash da senha", async () => {
  const repository = {
    show: () => Promise.resolve(createUser()),
    findByEmail: () => Promise.resolve(null),
    update: () => Promise.resolve(createUser()),
  };

  const passwordService = {
    hash: () => Promise.reject(new Error("Erro ao gerar hash")),
    compare: () => Promise.resolve(true),
  };

  const service = new UserUpdateService(
    repository,
    passwordService,
  );

  await assertRejects(
    () =>
      service.exec(userId, userId, {
        password: "nova-senha",
      }),
    Error,
    "Erro ao gerar hash",
  );
});
