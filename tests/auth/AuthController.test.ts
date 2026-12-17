import { assertEquals } from "@std/assert";
import { AuthController } from "../../features/auth/Auth/AuthController.ts";

interface ICreatedUser {
  name: string;
  email: string;
}

interface IFoundUser extends ICreatedUser {
  id: string;
  password: string;
  active: boolean;
}

function createSetup() {
  let createCalled = false;
  let findCalled = false;
  let hashCalled = false;
  let compareCalled = false;
  let tokenCalled = false;

  let receivedEmail = "";
  let receivedPassword = "";
  let receivedHash = "";
  let receivedUserId = "";
  let receivedCreatedData: unknown;

  let responseMethod = "";
  let responseMessage = "";
  let responseData: unknown;

  let createError: Error | null = null;
  let findError: Error | null = null;
  let hashError: Error | null = null;
  let compareError: Error | null = null;
  let tokenError: Error | null = null;

  let foundUser: IFoundUser | null = {
    id: "507f1f77bcf86cd799439011",
    name: "Esther",
    email: "est@email.com",
    password: "hashed-password",
    active: true,
  };

  let passwordMatches = true;

  const repository = {
    create: (data: {
      name: string;
      email: string;
      password: string;
    }): Promise<ICreatedUser> => {
      createCalled = true;
      receivedCreatedData = data;

      if (createError) return Promise.reject(createError);

      return Promise.resolve({
        name: data.name,
        email: data.email,
      });
    },

    findByEmail: (email: string): Promise<IFoundUser | null> => {
      findCalled = true;
      receivedEmail = email;

      if (findError) return Promise.reject(findError);

      return Promise.resolve(foundUser);
    },
  };

  const passwordService = {
    hash: (password: string): Promise<string> => {
      hashCalled = true;
      receivedPassword = password;

      if (hashError) return Promise.reject(hashError);

      return Promise.resolve("hashed-password");
    },

    compare: (
      password: string,
      hash: string,
    ): Promise<boolean> => {
      compareCalled = true;
      receivedPassword = password;
      receivedHash = hash;

      if (compareError) return Promise.reject(compareError);

      return Promise.resolve(passwordMatches);
    },
  };

  const tokenService = {
    generate: (userId: string): Promise<string> => {
      tokenCalled = true;
      receivedUserId = userId;

      if (tokenError) return Promise.reject(tokenError);

      return Promise.resolve("fake-jwt-token");
    },
  };

  const response = {
    send_created: (message: string, data?: unknown): void => {
      responseMethod = "created";
      responseMessage = message;
      responseData = data;
    },

    send_ok: (message: string, data?: unknown): void => {
      responseMethod = "ok";
      responseMessage = message;
      responseData = data;
    },

    send_badRequest: (message: string, data?: unknown): void => {
      responseMethod = "badRequest";
      responseMessage = message;
      responseData = data;
    },

    send_internalServerError: (message: string): void => {
      responseMethod = "internalServerError";
      responseMessage = message;
    },
  };

  const controller = new AuthController(
    repository,
    passwordService,
    tokenService,
  );

  return {
    controller,
    response,
    state: {
      get createCalled() {
        return createCalled;
      },
      get findCalled() {
        return findCalled;
      },
      get hashCalled() {
        return hashCalled;
      },
      get compareCalled() {
        return compareCalled;
      },
      get tokenCalled() {
        return tokenCalled;
      },
      get receivedEmail() {
        return receivedEmail;
      },
      get receivedPassword() {
        return receivedPassword;
      },
      get receivedHash() {
        return receivedHash;
      },
      get receivedUserId() {
        return receivedUserId;
      },
      get receivedCreatedData() {
        return receivedCreatedData;
      },
      get responseMethod() {
        return responseMethod;
      },
      get responseMessage() {
        return responseMessage;
      },
      get responseData() {
        return responseData;
      },
      set createError(value: Error | null) {
        createError = value;
      },
      set findError(value: Error | null) {
        findError = value;
      },
      set hashError(value: Error | null) {
        hashError = value;
      },
      set compareError(value: Error | null) {
        compareError = value;
      },
      set tokenError(value: Error | null) {
        tokenError = value;
      },
      set foundUser(value: IFoundUser | null) {
        foundUser = value;
      },
      set passwordMatches(value: boolean) {
        passwordMatches = value;
      },
    },
  };
}

// CADASTRO

Deno.test("Deve cadastrar usuário com sucesso", async () => {
  const { controller, response, state } = createSetup();

  await controller.create({
    body: {
      name: "Esther",
      email: "est@email.com",
      password: "senha123",
    },
  }, response);

  assertEquals(state.hashCalled, true);
  assertEquals(state.createCalled, true);
  assertEquals(state.responseMethod, "created");
  assertEquals(state.receivedPassword, "senha123");

  assertEquals(state.receivedCreatedData, {
    name: "Esther",
    email: "est@email.com",
    password: "hashed-password",
  });

  assertEquals(state.responseData, {
    name: "Esther",
    email: "est@email.com",
  });
});

Deno.test("Deve rejeitar cadastro com dados inválidos", async () => {
  const { controller, response, state } = createSetup();

  await controller.create({
    body: {
      name: "",
      email: "email-invalido",
      password: "123",
    },
  }, response);

  assertEquals(state.responseMethod, "badRequest");
  assertEquals(state.hashCalled, false);
  assertEquals(state.createCalled, false);
});

Deno.test("Deve responder erro interno quando falhar ao gerar hash", async () => {
  const { controller, response, state } = createSetup();

  state.hashError = new Error("Falha no hash");

  await controller.create({
    body: {
      name: "Esther",
      email: "est@email.com",
      password: "senha123",
    },
  }, response);

  assertEquals(state.hashCalled, true);
  assertEquals(state.createCalled, false);
  assertEquals(state.responseMethod, "internalServerError");
});

Deno.test("Deve responder erro interno quando falhar ao cadastrar usuário", async () => {
  const { controller, response, state } = createSetup();

  state.createError = new Error("Falha no banco");

  await controller.create({
    body: {
      name: "Esther",
      email: "est@email.com",
      password: "senha123",
    },
  }, response);

  assertEquals(state.hashCalled, true);
  assertEquals(state.createCalled, true);
  assertEquals(state.responseMethod, "internalServerError");
});

// LOGIN

Deno.test("Deve realizar login com sucesso", async () => {
  const { controller, response, state } = createSetup();

  await controller.login({
    body: {
      email: "est@email.com",
      password: "senha123",
    },
  }, response);

  assertEquals(state.findCalled, true);
  assertEquals(state.compareCalled, true);
  assertEquals(state.tokenCalled, true);
  assertEquals(state.receivedEmail, "est@email.com");
  assertEquals(state.receivedPassword, "senha123");
  assertEquals(state.receivedHash, "hashed-password");
  assertEquals(state.receivedUserId, "507f1f77bcf86cd799439011");
  assertEquals(state.responseMethod, "ok");

  assertEquals(state.responseData, {
    name: "Esther",
    token: "fake-jwt-token",
  });
});

Deno.test("Deve rejeitar login com dados inválidos", async () => {
  const { controller, response, state } = createSetup();

  await controller.login({
    body: {
      email: "email-invalido",
      password: "",
    },
  }, response);

  assertEquals(state.responseMethod, "badRequest");
  assertEquals(state.findCalled, false);
  assertEquals(state.compareCalled, false);
  assertEquals(state.tokenCalled, false);
});

Deno.test("Deve rejeitar login quando usuário não existir", async () => {
  const { controller, response, state } = createSetup();

  state.foundUser = null;

  await controller.login({
    body: {
      email: "est@email.com",
      password: "senha123",
    },
  }, response);

  assertEquals(state.findCalled, true);
  assertEquals(state.compareCalled, false);
  assertEquals(state.tokenCalled, false);
  assertEquals(state.responseMethod, "badRequest");
});

Deno.test("Deve rejeitar login quando usuário estiver inativo", async () => {
  const { controller, response, state } = createSetup();

  state.foundUser = {
    id: "507f1f77bcf86cd799439011",
    name: "Esther",
    email: "est@email.com",
    password: "hashed-password",
    active: false,
  };

  await controller.login({
    body: {
      email: "est@email.com",
      password: "senha123",
    },
  }, response);

  assertEquals(state.findCalled, true);
  assertEquals(state.compareCalled, false);
  assertEquals(state.tokenCalled, false);
  assertEquals(state.responseMethod, "badRequest");
});

Deno.test("Deve rejeitar login quando a senha estiver incorreta", async () => {
  const { controller, response, state } = createSetup();

  state.passwordMatches = false;

  await controller.login({
    body: {
      email: "est@email.com",
      password: "senha-incorreta",
    },
  }, response);

  assertEquals(state.findCalled, true);
  assertEquals(state.compareCalled, true);
  assertEquals(state.tokenCalled, false);
  assertEquals(state.responseMethod, "badRequest");
});

Deno.test("Deve responder erro interno quando falhar ao buscar usuário", async () => {
  const { controller, response, state } = createSetup();

  state.findError = new Error("Falha na consulta");

  await controller.login({
    body: {
      email: "est@email.com",
      password: "senha123",
    },
  }, response);

  assertEquals(state.findCalled, true);
  assertEquals(state.responseMethod, "internalServerError");
});

Deno.test("Deve responder erro interno quando falhar ao comparar senha", async () => {
  const { controller, response, state } = createSetup();

  state.compareError = new Error("Falha na comparação");

  await controller.login({
    body: {
      email: "est@email.com",
      password: "senha123",
    },
  }, response);

  assertEquals(state.compareCalled, true);
  assertEquals(state.tokenCalled, false);
  assertEquals(state.responseMethod, "internalServerError");
});

Deno.test("Deve responder erro interno quando falhar ao gerar token", async () => {
  const { controller, response, state } = createSetup();

  state.tokenError = new Error("Falha ao gerar token");

  await controller.login({
    body: {
      email: "est@email.com",
      password: "senha123",
    },
  }, response);

  assertEquals(state.tokenCalled, true);
  assertEquals(state.responseMethod, "internalServerError");
});
