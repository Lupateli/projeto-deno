import { Types } from "npm:mongoose";
import { assertEquals } from "@std/assert";
import { UserUpdateService } from "../../features/api/Users/services/UserUpdateService.ts";

const userId = "507f1f77bcf86cd799439011";

// Atualização do próprio nome
Deno.test("Deve permitir que o usuário atualize o próprio nome", async () => {
  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome antigo",
    email: "teste@email.com",
    password: "hash_da_senha",
    active: true,
    tasks: [],
  };

  const fakePasswordService = {
    hash: async (password: string) => `hashed_${password}`,
    compare: async () => true,
  };

  let repositoryUpdateCalled = false;
  let receivedData: Record<string, unknown> = {};

  const fakeRepository = {
    show: async () => fakeUser,
    findByEmail: async () => null,
    update: async (_id: string, data: Record<string, unknown>) => {
      receivedData = data;
      repositoryUpdateCalled = true;

      return { ...fakeUser, ...data };
    },
  };

  const service = new UserUpdateService(fakeRepository, fakePasswordService);

  const result = await service.exec(userId, userId, {
    name: "Novo nome",
  });

  assertEquals(result.status, "success");
  assertEquals(receivedData, { name: "Novo nome" });
  assertEquals(repositoryUpdateCalled, true);
});

// Atualização do próprio e-mail
Deno.test("Deve permitir que o usuário atualize o próprio email", async () => {
  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome antigo",
    email: "emailantigo@email.com",
    password: "hash_da_senha",
    active: true,
    tasks: [],
  };

  const fakePasswordService = {
    hash: async (password: string) => `hashed_${password}`,
    compare: async () => true,
  };

  let repositoryUpdateCalled = false;
  let receivedData: Record<string, unknown> = {};

  const fakeRepository = {
    show: async () => fakeUser,
    findByEmail: async () => null,
    update: async (_id: string, data: Record<string, unknown>) => {
      receivedData = data;
      repositoryUpdateCalled = true;

      return { ...fakeUser, ...data };
    },
  };

  const service = new UserUpdateService(fakeRepository, fakePasswordService);

  const result = await service.exec(userId, userId, {
    email: "novo@email.com",
  });

  assertEquals(result.status, "success");
  assertEquals(receivedData.email, "novo@email.com");
  assertEquals(repositoryUpdateCalled, true);
});

// Email já pertence a outro usuário
Deno.test("Deve impedir a atualização com e-mail de outro usuário", async () => {
  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome antigo",
    email: "teste@email.com",
    password: "hash_da_senha",
    active: true,
    tasks: [],
  };

  const fakePasswordService = {
    hash: async (password: string) => `hashed_${password}`,
    compare: async () => true,
  };

  let repositoryUpdateCalled = false;

  const fakeRepository = {
    show: async () => fakeUser,
    findByEmail: async () => ({
      ...fakeUser,
      _id: new Types.ObjectId("507f1f77bcf86cd799439012"),
    }),
    update: async () => {
      repositoryUpdateCalled = true;
      return fakeUser;
    },
  };

  const service = new UserUpdateService(fakeRepository, fakePasswordService);

  const result = await service.exec(userId, userId, {
    email: "outro@email.com",
  });

  assertEquals(result.status, "email_already_exists");
  assertEquals(repositoryUpdateCalled, false);
});

// Manter o próprio email
Deno.test("Deve permitir manter o próprio e-mail atual", async () => {
  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome antigo",
    email: "teste@email.com",
    password: "hash_da_senha",
    active: true,
    tasks: [],
  };

  const fakePasswordService = {
    hash: async (password: string) => `hashed_${password}`,
    compare: async () => true,
  };

  let repositoryUpdateCalled = false;

  const fakeRepository = {
    show: async () => fakeUser,
    findByEmail: async () => fakeUser,
    update: async () => {
      repositoryUpdateCalled = true;
      return fakeUser;
    },
  };

  const service = new UserUpdateService(fakeRepository, fakePasswordService);

  const result = await service.exec(userId, userId, {
    email: "teste@email.com",
  });

  assertEquals(result.status, "success");
  assertEquals(repositoryUpdateCalled, true);
});

// Usuário não pode atualizar os dados de outro usuário
Deno.test("Deve impedir a atualização dos dados de outro usuário", async () => {
  let repositoryCalled = false;

  const fakeRepository = {
    show: async () => {
      repositoryCalled = true;
      return null;
    },
    findByEmail: async () => {
      repositoryCalled = true;
      return null;
    },
    update: async () => {
      repositoryCalled = true;
      return null;
    },
  };

  const fakePasswordService = {
    hash: async (password: string) => `hashed_${password}`,
    compare: async () => true,
  };

  const service = new UserUpdateService(fakeRepository, fakePasswordService);

  const result = await service.exec(
    "507f1f77bcf86cd799439012",
    userId,
    { name: "Novo nome" },
  );

  assertEquals(result.status, "forbidden");
  assertEquals(repositoryCalled, false);
});

// Usuário não encontrado
Deno.test("Deve retornar not_found quando o usuário não existir", async () => {
  let repositoryUpdateCalled = false;
  let findByEmailCalled = false;

  const fakeRepository = {
    show: async () => null,
    findByEmail: async () => {
      findByEmailCalled = true;
      return null;
    },
    update: async () => {
      repositoryUpdateCalled = true;
      return null;
    },
  };

  const fakePasswordService = {
    hash: async (password: string) => `hashed_${password}`,
    compare: async () => true,
  };

  const service = new UserUpdateService(fakeRepository, fakePasswordService);

  const result = await service.exec(userId, userId, {
    name: "Novo nome",
  });

  assertEquals(result.status, "not_found");
  assertEquals(findByEmailCalled, false);
  assertEquals(repositoryUpdateCalled, false);
});

// Atualização sem dados
Deno.test("Deve rejeitar uma atualização sem dados", async () => {
  let repositoryUpdateCalled = false;

  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome antigo",
    email: "teste@email.com",
    password: "hash_da_senha",
    active: true,
    tasks: [],
  };

  const fakeRepository = {
    show: async () => fakeUser,
    findByEmail: async () => null,
    update: async () => {
      repositoryUpdateCalled = true;
      return fakeUser;
    },
  };

  const fakePasswordService = {
    hash: async (password: string) => `hashed_${password}`,
    compare: async () => true,
  };

  const service = new UserUpdateService(fakeRepository, fakePasswordService);

  const result = await service.exec(userId, userId, {});

  assertEquals(result.status, "invalid_data");
  assertEquals(repositoryUpdateCalled, false);
});

// Nome vazio
Deno.test("Deve rejeitar um nome vazio", async () => {
  let repositoryUpdateCalled = false;

  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome antigo",
    email: "teste@email.com",
    password: "hash_da_senha",
    active: true,
    tasks: [],
  };

  const fakeRepository = {
    show: async () => fakeUser,
    findByEmail: async () => null,
    update: async () => {
      repositoryUpdateCalled = true;
      return fakeUser;
    },
  };

  const fakePasswordService = {
    hash: async (password: string) => `hashed_${password}`,
    compare: async () => true,
  };

  const service = new UserUpdateService(fakeRepository, fakePasswordService);

  const result = await service.exec(userId, userId, {
    name: "   ",
  });

  assertEquals(result.status, "invalid_data");
  assertEquals(repositoryUpdateCalled, false);
});

// E-mail inválido
Deno.test("Deve rejeitar um e-mail inválido", async () => {
  let repositoryUpdateCalled = false;

  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome antigo",
    email: "teste@email.com",
    password: "hash_da_senha",
    active: true,
    tasks: [],
  };

  const fakeRepository = {
    show: async () => fakeUser,
    findByEmail: async () => null,
    update: async () => {
      repositoryUpdateCalled = true;
      return fakeUser;
    },
  };

  const fakePasswordService = {
    hash: async (password: string) => `hashed_${password}`,
    compare: async () => true,
  };

  const service = new UserUpdateService(fakeRepository, fakePasswordService);

  const result = await service.exec(userId, userId, {
    email: "email-invalido",
  });

  assertEquals(result.status, "invalid_data");
  assertEquals(repositoryUpdateCalled, false);
});

// Senha curta
Deno.test("Deve rejeitar uma senha com menos de 8 caracteres", async () => {
  let repositoryUpdateCalled = false;

  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome antigo",
    email: "teste@email.com",
    password: "hash_da_senha",
    active: true,
    tasks: [],
  };

  const fakeRepository = {
    show: async () => fakeUser,
    findByEmail: async () => null,
    update: async () => {
      repositoryUpdateCalled = true;
      return fakeUser;
    },
  };

  const fakePasswordService = {
    hash: async (password: string) => `hashed_${password}`,
    compare: async () => true,
  };

  const service = new UserUpdateService(fakeRepository, fakePasswordService);

  const result = await service.exec(userId, userId, {
    password: "1234567",
  });

  assertEquals(result.status, "invalid_data");
  assertEquals(repositoryUpdateCalled, false);
});

// Campo não permitido
Deno.test("Deve rejeitar campos não permitidos", async () => {
  let repositoryUpdateCalled = false;

  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome antigo",
    email: "teste@email.com",
    password: "hash_da_senha",
    active: true,
    tasks: [],
  };

  const fakeRepository = {
    show: async () => fakeUser,
    findByEmail: async () => null,
    update: async () => {
      repositoryUpdateCalled = true;
      return fakeUser;
    },
  };

  const fakePasswordService = {
    hash: async (password: string) => `hashed_${password}`,
    compare: async () => true,
  };

  const service = new UserUpdateService(fakeRepository, fakePasswordService);

  const invalidData = {
    name: "Nome válido",
    role: "admin",
  };

  const result = await service.exec(userId, userId, invalidData);

  assertEquals(result.status, "invalid_data");
  assertEquals(repositoryUpdateCalled, false);
});

// Enviar somente os campos recebidos
Deno.test("Deve enviar somente os campos recebidos para atualização", async () => {
  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome antigo",
    email: "teste@email.com",
    password: "hash_da_senha",
    active: true,
    tasks: [],
  };

  const fakePasswordService = {
    hash: async (password: string) => `hashed_${password}`,
    compare: async () => true,
  };

  let receivedData: Record<string, unknown> = {};

  const fakeRepository = {
    show: async () => fakeUser,
    findByEmail: async () => null,
    update: async (_id: string, data: Record<string, unknown>) => {
      receivedData = data;
      return { ...fakeUser, ...data };
    },
  };

  const service = new UserUpdateService(fakeRepository, fakePasswordService);

  const data = {
    name: "Novo nome",
    email: "novo@email.com",
  };

  const result = await service.exec(userId, userId, data);

  assertEquals(result.status, "success");
  assertEquals(receivedData, data);
});

// Repositório não conseguiu atualizar o usuário
Deno.test("Deve retornar not_found se o repositório não atualizar o usuário", async () => {
  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome antigo",
    email: "teste@email.com",
    password: "hash_da_senha",
    active: true,
    tasks: [],
  };

  const fakePasswordService = {
    hash: async (password: string) => `hashed_${password}`,
    compare: async () => true,
  };

  let repositoryUpdateCalled = false;

  const fakeRepository = {
    show: async () => fakeUser,
    findByEmail: async () => null,
    update: async () => {
      repositoryUpdateCalled = true;
      return null;
    },
  };

  const service = new UserUpdateService(fakeRepository, fakePasswordService);

  const result = await service.exec(userId, userId, {
    name: "Novo nome",
  });

  assertEquals(result.status, "not_found");
  assertEquals(repositoryUpdateCalled, true);
});

// Atualizar senha
Deno.test("Deve atualizar a senha utilizando hash", async () => {
  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome nome",
    email: "email@email.com",
    password: "hash_antigo",
    active: true,
    tasks: [],
  };

  let receivedPassword = "";
  let receivedUpdateData: any = {};

  const fakeRepository = {
    show: async () => fakeUser,

    findByEmail: async () => null,

    update: async (_id: string, data: any) => {
      receivedUpdateData = data;

      return {
        ...fakeUser,
        ...data,
      };
    },
  };

  const fakePasswordService = {
    hash: async (password: string) => {
      receivedPassword = password;
      return "novo_hash_da_senha";
    },

    compare: async () => false,
  };

  const service = new UserUpdateService(
    fakeRepository,
    fakePasswordService,
  );

  const result = await service.exec(userId, userId, {
    password: "senha_nova_123",
  });

  assertEquals(receivedPassword, "senha_nova_123");

  assertEquals(
    receivedUpdateData.password,
    "novo_hash_da_senha",
  );

  assertEquals(
    receivedUpdateData.password === "senha_nova_123",
    false,
  );

  assertEquals(result.status, "success");
});

Deno.test("Não deve executar hash quando atualizar apenas o nome", async () => {
  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome antigo",
    email: "email@email.com",
    password: "hash_antigo",
    active: true,
    tasks: [],
  };

  let hashCalled = false;

  const fakeRepository = {
    show: async () => fakeUser,
    findByEmail: async () => null,

    update: async (_id: string, data: any) => ({
      ...fakeUser,
      ...data,
    }),
  };

  const fakePasswordService = {
    hash: async (_password: string) => {
      hashCalled = true;
      return "novo_hash";
    },

    compare: async () => false,
  };

  const service = new UserUpdateService(
    fakeRepository,
    fakePasswordService,
  );

  const result = await service.exec(userId, userId, {
    name: "Nome novo",
  });

  assertEquals(result.status, "success");
  assertEquals(hashCalled, false);
});

Deno.test("Não deve executar hash quando a senha for inválida", async () => {
  const fakeUser = {
    _id: new Types.ObjectId(userId),
    name: "Nome nome",
    email: "email@email.com",
    password: "hash_antigo",
    active: true,
    tasks: [],
  };

  let hashCalled = false;

  const fakeRepository = {
    show: async () => fakeUser,
    findByEmail: async () => null,
    update: async () => fakeUser,
  };

  const fakePasswordService = {
    hash: async (_password: string) => {
      hashCalled = true;
      return "novo_hash";
    },
    compare: async () => false,
  };

  const service = new UserUpdateService(
    fakeRepository,
    fakePasswordService,
  );

  const result = await service.exec(userId, userId, {
    password: "123",
  });

  assertEquals(result.status, "invalid_data");
  assertEquals(hashCalled, false);
});

Deno.test("Não deve executar hash quando o usuário não tem autorização", async () => {
  let hashCalled = false;
  let repositoryCalled = false;

  const fakeRepository = {
    show: async () => {
      repositoryCalled = true;
      return null;
    },

    findByEmail: async () => null,

    update: async () => null,
  };

  const fakePasswordService = {
    hash: async (_password: string) => {
      hashCalled = true;
      return "novo_hash";
    },

    compare: async () => false,
  };

  const service = new UserUpdateService(
    fakeRepository,
    fakePasswordService,
  );

  const result = await service.exec(
    userId,
    "507f1f77bcf86cd799439099",
    {
      password: "senha_nova_123",
    },
  );

  assertEquals(result.status, "forbidden");
  assertEquals(repositoryCalled, false);
  assertEquals(hashCalled, false);
});
