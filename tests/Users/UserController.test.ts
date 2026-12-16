import { assertEquals } from "@std/assert";
import { UserController } from "../../features/api/Users/UserController.ts";

const userId = "507f1f77bcf86cd799439011";

// Deve listar usuários com sucesso
Deno.test("Deve listar usuários com sucesso", async () => {
  let serviceCalled = false;
  let receivedMessage = "";
  let receivedData: unknown;

  const fakeIndexService = {
    exec: () => {
      serviceCalled = true;

      return Promise.resolve([
        {
          _id: userId,
          name: "Usuario Teste",
          email: "teste@email.com",
          active: true,
        },
      ]);
    },
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: (message: string, data?: unknown) => {
      receivedMessage = message;
      receivedData = data;
    },
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.index(
    { body: {}, params: { id: "" } },
    fakeResponse,
  );

  assertEquals(serviceCalled, true);
  assertEquals(receivedMessage, "Usuários encontrados!");
  assertEquals(receivedData, [
    {
      _id: userId,
      name: "Usuario Teste",
      email: "teste@email.com",
      active: true,
    },
  ]);
});

// Deve tratar erro ao listar usuários
Deno.test("Deve tratar erro ao listar usuários", async () => {
  let receivedMessage = "";

  const fakeIndexService = {
    exec: () => Promise.reject(new Error("Erro no serviço")),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: () => {},
    send_internalServerError: (message: string) => {
      receivedMessage = message;
    },
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.index(
    { body: {}, params: { id: "" } },
    fakeResponse,
  );

  assertEquals(receivedMessage, "Erro ao buscar usuários.");
});

// Deve buscar usuário por ID com sucesso
Deno.test("Deve buscar usuário por ID com sucesso", async () => {
  let receivedId = "";
  let receivedMessage = "";
  let receivedData: unknown;

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: (id: string) => {
      receivedId = id;

      return Promise.resolve({
        _id: userId,
        name: "Usuário Teste",
        email: "teste@email.com",
        active: true,
      });
    },
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: (message: string, data?: unknown) => {
      receivedMessage = message;
      receivedData = data;
    },
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.show(
    { body: {}, params: { id: userId } },
    fakeResponse,
  );

  assertEquals(receivedId, userId);
  assertEquals(receivedMessage, "Usuário encontrado!");
  assertEquals(receivedData !== undefined, true);
});

// Deve rejeitar ID inválido no show
Deno.test("Deve rejeitar ID inválido no show", async () => {
  let serviceCalled = false;
  let receivedMessage = "";

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => {
      serviceCalled = true;
      return Promise.resolve(null);
    },
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: (message: string) => {
      receivedMessage = message;
    },
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.show(
    { body: {}, params: { id: "id-invalido" } },
    fakeResponse,
  );

  assertEquals(serviceCalled, false);
  assertEquals(receivedMessage, "ID do usuário inválido.");
});

// Deve retornar not_found quando usuário não existe
Deno.test("Deve retornar not_found quando usuário não existe", async () => {
  let receivedMessage = "";

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: (message: string) => {
      receivedMessage = message;
    },
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.show(
    { body: {}, params: { id: userId } },
    fakeResponse,
  );

  assertEquals(receivedMessage, "Usuário não encontrado.");
});

// Deve atualizar usuário com sucesso
Deno.test("Deve atualizar usuário com sucesso", async () => {
  let serviceCalled = false;
  let receivedId = "";
  let receivedUserId = "";
  let receivedData: unknown;
  let receivedMessage = "";

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const fakeUpdateService = {
    exec: (
      id: string,
      userId: string,
      data: {
        name?: string;
        email?: string;
        password?: string;
      },
    ) => {
      serviceCalled = true;
      receivedId = id;
      receivedUserId = userId;
      receivedData = data;

      return Promise.resolve({
        status: "success" as const,
        user: { _id: userId, name: "Novo Nome" },
      });
    },
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: (message: string) => {
      receivedMessage = message;
    },
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.update(
    {
      body: { name: "Novo Nome" },
      user: userId,
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(serviceCalled, true);
  assertEquals(receivedId, userId);
  assertEquals(receivedUserId, userId);
  assertEquals(receivedData, { name: "Novo Nome" });
  assertEquals(receivedMessage, "Usuário atualizado!");
});

// Deve rejeitar ID inválido no update
Deno.test("Deve rejeitar ID inválido no update", async () => {
  let serviceCalled = false;
  let receivedMessage = "";

  const fakeIndexService = { exec: () => Promise.resolve([]) };
  const fakeShowService = { exec: () => Promise.resolve(null) };

  const fakeUpdateService = {
    exec: () => {
      serviceCalled = true;
      return Promise.resolve({ status: "not_found" as const });
    },
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: (message: string) => {
      receivedMessage = message;
    },
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.update(
    {
      body: { name: "Novo Nome" },
      user: userId,
      params: { id: "id-invalido" },
    },
    fakeResponse,
  );

  assertEquals(serviceCalled, false);
  assertEquals(receivedMessage, "ID do usuário inválido.");
});

// Deve rejeitar dados inválidos no update
Deno.test("Deve rejeitar dados inválidos no update", async () => {
  let serviceCalled = false;
  let receivedMessage = "";
  let receivedErrors: unknown;

  const fakeIndexService = { exec: () => Promise.resolve([]) };
  const fakeShowService = { exec: () => Promise.resolve(null) };

  const fakeUpdateService = {
    exec: () => {
      serviceCalled = true;
      return Promise.resolve({ status: "not_found" as const });
    },
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: (message: string, errors?: unknown) => {
      receivedMessage = message;
      receivedErrors = errors;
    },
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.update(
    {
      body: { name: "" },
      user: userId,
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(serviceCalled, false);
  assertEquals(receivedMessage, "Dados inválidos!");
  assertEquals(receivedErrors !== undefined, true);
});

// Deve rejeitar atualização sem usuário autenticado
Deno.test("Deve rejeitar atualização sem usuário autenticado", async () => {
  let serviceCalled = false;
  let receivedMessage = "";

  const fakeIndexService = { exec: () => Promise.resolve([]) };
  const fakeShowService = { exec: () => Promise.resolve(null) };

  const fakeUpdateService = {
    exec: () => {
      serviceCalled = true;
      return Promise.resolve({ status: "not_found" as const });
    },
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: (message: string) => {
      receivedMessage = message;
    },
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.update(
    {
      body: { name: "Novo Nome" },
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(serviceCalled, false);
  assertEquals(receivedMessage, "Usuário não autenticado.");
});

// Deve tratar usuário não encontrado no update
Deno.test("Deve tratar usuário não encontrado no update", async () => {
  let receivedMessage = "";

  const fakeIndexService = { exec: () => Promise.resolve([]) };
  const fakeShowService = { exec: () => Promise.resolve(null) };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: (message: string) => {
      receivedMessage = message;
    },
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.update(
    {
      body: { name: "Novo Nome" },
      user: userId,
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(receivedMessage, "Usuário não encontrado.");
});

// Deve tratar e-mail já cadastrado no update
Deno.test("Deve tratar e-mail já cadastrado no update", async () => {
  let receivedMessage = "";

  const fakeIndexService = { exec: () => Promise.resolve([]) };
  const fakeShowService = { exec: () => Promise.resolve(null) };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "email_already_exists" as const }),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: (message: string) => {
      receivedMessage = message;
    },
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.update(
    {
      body: { email: "existente@email.com" },
      user: userId,
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(receivedMessage, "Este e-mail já está cadastrado.");
});

// Deve rejeitar atualização de outro usuário
Deno.test("Deve rejeitar atualização de outro usuário", async () => {
  let receivedMessage = "";

  const fakeIndexService = { exec: () => Promise.resolve([]) };
  const fakeShowService = { exec: () => Promise.resolve(null) };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "forbidden" as const }),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: (message: string) => {
      receivedMessage = message;
    },
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.update(
    {
      body: { name: "Novo Nome" },
      user: "507f1f77bcf86cd799439012",
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(
    receivedMessage,
    "Você não tem permissão para alterar esses dados.",
  );
});

// Deve tratar erro interno no update
Deno.test("Deve tratar erro interno no update", async () => {
  let receivedMessage = "";

  const fakeIndexService = { exec: () => Promise.resolve([]) };
  const fakeShowService = { exec: () => Promise.resolve(null) };

  const fakeUpdateService = {
    exec: () => Promise.reject(new Error("Erro no serviço")),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: () => {},
    send_internalServerError: (message: string) => {
      receivedMessage = message;
    },
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.update(
    {
      body: { name: "Novo Nome" },
      user: userId,
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(receivedMessage, "Erro ao atualizar usuário.");
});

// Deve excluir usuário com sucesso
Deno.test("Deve excluir usuário com sucesso", async () => {
  let serviceCalled = false;
  let receivedId = "";
  let receivedUserId = "";
  let receivedMessage = "";

  const fakeIndexService = { exec: () => Promise.resolve([]) };
  const fakeShowService = { exec: () => Promise.resolve(null) };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: (id: string, authenticatedUserId: string) => {
      serviceCalled = true;
      receivedId = id;
      receivedUserId = authenticatedUserId;

      return Promise.resolve({
        status: "success" as const,
        user: { _id: id, name: "Usuário Teste" },
      });
    },
  };

  const fakeResponse = {
    send_ok: (message: string) => {
      receivedMessage = message;
    },
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.destroy(
    {
      body: {},
      user: userId,
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(serviceCalled, true);
  assertEquals(receivedId, userId);
  assertEquals(receivedUserId, userId);
  assertEquals(receivedMessage, "Usuário excluído com sucesso.");
});

// Deve rejeitar ID inválido no destroy
Deno.test("Deve rejeitar ID inválido no destroy", async () => {
  let serviceCalled = false;
  let receivedMessage = "";

  const fakeIndexService = { exec: () => Promise.resolve([]) };
  const fakeShowService = { exec: () => Promise.resolve(null) };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: () => {
      serviceCalled = true;
      return Promise.resolve({ status: "not_found" as const });
    },
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: (message: string) => {
      receivedMessage = message;
    },
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.destroy(
    {
      body: {},
      user: userId,
      params: { id: "id-invalido" },
    },
    fakeResponse,
  );

  assertEquals(serviceCalled, false);
  assertEquals(receivedMessage, "ID do usuário inválido.");
});

// Deve rejeitar exclusão sem usuário autenticado
Deno.test("Deve rejeitar exclusão sem usuário autenticado", async () => {
  let serviceCalled = false;
  let receivedMessage = "";

  const fakeIndexService = { exec: () => Promise.resolve([]) };
  const fakeShowService = { exec: () => Promise.resolve(null) };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: () => {
      serviceCalled = true;
      return Promise.resolve({ status: "not_found" as const });
    },
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: (message: string) => {
      receivedMessage = message;
    },
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.destroy(
    {
      body: {},
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(serviceCalled, false);
  assertEquals(receivedMessage, "Usuário não autenticado.");
});

// Deve tratar usuário não encontrado no destroy
Deno.test("Deve tratar usuário não encontrado no destroy", async () => {
  let receivedMessage = "";

  const fakeIndexService = { exec: () => Promise.resolve([]) };
  const fakeShowService = { exec: () => Promise.resolve(null) };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: (message: string) => {
      receivedMessage = message;
    },
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.destroy(
    {
      body: {},
      user: userId,
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(receivedMessage, "Usuário não encontrado.");
});

// Deve rejeitar exclusão de outro usuário
Deno.test("Deve rejeitar exclusão de outro usuário", async () => {
  let receivedMessage = "";

  const fakeIndexService = { exec: () => Promise.resolve([]) };
  const fakeShowService = { exec: () => Promise.resolve(null) };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "forbidden" as const }),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: (message: string) => {
      receivedMessage = message;
    },
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.destroy(
    {
      body: {},
      user: "507f1f77bcf86cd799439012",
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(
    receivedMessage,
    "Você não tem permissão para excluir esse usuário.",
  );
});

// Deve tratar erro interno no destroy
Deno.test("Deve tratar erro interno no destroy", async () => {
  let receivedMessage = "";

  const fakeIndexService = { exec: () => Promise.resolve([]) };
  const fakeShowService = { exec: () => Promise.resolve(null) };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: () => Promise.reject(new Error("Erro no serviço")),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: () => {},
    send_internalServerError: (message: string) => {
      receivedMessage = message;
    },
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.destroy(
    {
      body: {},
      user: userId,
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(receivedMessage, "Erro ao excluir usuário.");
});

// Deve tratar erro interno ao buscar usuário por ID
Deno.test("Deve tratar erro interno ao buscar usuário por ID", async () => {
  let receivedMessage = "";

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.reject(new Error("Erro no serviço")),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: () => {},
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: () => {},
    send_internalServerError: (message: string) => {
      receivedMessage = message;
    },
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.show(
    { body: {}, params: { id: userId } },
    fakeResponse,
  );

  assertEquals(receivedMessage, "Erro ao buscar usuário.");
});

// Deve encaminhar e-mail e senha corretamente ao serviço de atualização
Deno.test("Deve encaminhar e-mail e senha corretamente ao serviço de atualização", async () => {
  let serviceCalled = false;
  let receivedData: unknown;
  let receivedMessage = "";
  let receivedResponseData: unknown;

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const fakeUpdateService = {
    exec: (
      id: string,
      _authenticatedUserId: string,
      data: {
        name?: string;
        email?: string;
        password?: string;
      },
    ) => {
      serviceCalled = true;
      receivedData = data;

      return Promise.resolve({
        status: "success" as const,
        user: {
          _id: id,
          name: "Usuário Teste",
          email: "novo@email.com",
        },
      });
    },
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeResponse = {
    send_ok: (message: string, data?: unknown) => {
      receivedMessage = message;
      receivedResponseData = data;
    },
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.update(
    {
      body: {
        email: "novo@email.com",
        password: "senha12345",
      },
      user: userId,
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(serviceCalled, true);
  assertEquals(receivedData, {
    email: "novo@email.com",
    password: "senha12345",
  });
  assertEquals(receivedMessage, "Usuário atualizado!");
  assertEquals(receivedResponseData, {
    _id: userId,
    name: "Usuário Teste",
    email: "novo@email.com",
  });
});

// Deve retornar os dados do usuário após a exclusão
Deno.test("Deve retornar os dados do usuário após a exclusão", async () => {
  let receivedMessage = "";
  let receivedData: unknown;

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: (id: string, _authenticatedUserId: string) => {
      return Promise.resolve({
        status: "success" as const,
        user: {
          _id: id,
          name: "Usuário Teste",
          email: "teste@email.com",
        },
      });
    },
  };

  const fakeResponse = {
    send_ok: (message: string, data?: unknown) => {
      receivedMessage = message;
      receivedData = data;
    },
    send_created: () => {},
    send_badRequest: () => {},
    send_notFound: () => {},
    send_internalServerError: () => {},
    send_forbidden: () => {},
  };

  const controller = new UserController(
    fakeIndexService,
    fakeShowService,
    fakeUpdateService,
    fakeDeleteService,
  );

  await controller.destroy(
    {
      body: {},
      user: userId,
      params: { id: userId },
    },
    fakeResponse,
  );

  assertEquals(receivedMessage, "Usuário excluído com sucesso.");
  assertEquals(receivedData, {
    _id: userId,
    name: "Usuário Teste",
    email: "teste@email.com",
  });
});
