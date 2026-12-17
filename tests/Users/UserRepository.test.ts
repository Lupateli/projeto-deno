import { assertEquals, assertRejects } from "@std/assert";
import { Types } from "mongoose";
import { User } from "../../models/MyDatabaseDB/User/User.ts";
import { UserRepository } from "../../models/MyDatabaseDB/User/UserRepository.ts";

const userId = "507f1f77bcf86cd799439011";
const taskId = "507f1f77bcf86cd799439012";

function replaceUserModel(model: unknown): () => void {
  const original = User.model;
  Object.defineProperty(User, "model", {
    configurable: true,
    value: model,
  });

  return () => {
    Object.defineProperty(User, "model", {
      configurable: true,
      value: original,
    });
  };
}

Deno.test("UserRepository - index exclui password e ordena por createdAt", async () => {
  let projection: unknown;
  let sortArgument: unknown;
  let execCalled = false;

  const restore = replaceUserModel({
    find: () => ({
      select: (value: unknown) => {
        projection = value;
        return {
          sort: (sort: unknown) => {
            sortArgument = sort;
            return {
              exec: () => {
                execCalled = true;
                return Promise.resolve([]);
              },
            };
          },
        };
      },
    }),
  });

  try {
    const repository = new UserRepository();
    const result = await repository.index();

    assertEquals(projection, "-password");
    assertEquals(sortArgument, { createdAt: -1 });
    assertEquals(execCalled, true);
    assertEquals(result, []);
  } finally {
    restore();
  }
});

Deno.test("UserRepository - show busca por ID e exclui password", async () => {
  let receivedId: unknown;
  let projection: unknown;

  const restore = replaceUserModel({
    findById: (id: unknown) => {
      receivedId = id;
      return {
        select: (value: unknown) => {
          projection = value;
          return {
            exec: () => Promise.resolve(null),
          };
        },
      };
    },
  });

  try {
    const repository = new UserRepository();
    const result = await repository.show(userId);

    assertEquals(receivedId, userId);
    assertEquals(projection, "-password");
    assertEquals(result, null);
  } finally {
    restore();
  }
});

Deno.test("UserRepository - findByEmail usa o filtro de e-mail", async () => {
  let filter: unknown;

  const restore = replaceUserModel({
    findOne: (value: unknown) => {
      filter = value;
      return {
        exec: () => Promise.resolve(null),
      };
    },
  });

  try {
    const repository = new UserRepository();
    const result = await repository.findByEmail("teste@email.com");

    assertEquals(filter, { email: "teste@email.com" });
    assertEquals(result, null);
  } finally {
    restore();
  }
});

Deno.test("UserRepository - create encaminha dados do usuário", async () => {
  let receivedData: unknown;
  const restore = replaceUserModel({
    create: (data: unknown) => {
      receivedData = data;
      return Promise.resolve({ _id: userId });
    },
  });

  try {
    const repository = new UserRepository();
    const data = {
      name: "Usuário",
      email: "usuario@email.com",
      password: "hash",
    };
    const result = await repository.create(data);

    assertEquals(receivedData, data);
    assertEquals((result as unknown as { _id: string })._id, userId);
  } finally {
    restore();
  }
});

Deno.test("UserRepository - update encaminha sessão opcional e exclui password", async () => {
  let receivedId: unknown;
  let receivedData: unknown;
  let receivedOptions: unknown;
  let projection: unknown;
  const session = { id: "session" };

  const restore = replaceUserModel({
    findByIdAndUpdate: (id: unknown, data: unknown, options: unknown) => {
      receivedId = id;
      receivedData = data;
      receivedOptions = options;
      return {
        select: (value: unknown) => {
          projection = value;
          return {
            exec: () => Promise.resolve({ _id: userId }),
          };
        },
      };
    },
  });

  try {
    const repository = new UserRepository();
    const data = { name: "Novo nome" };
    await repository.update(
      userId,
      data,
      session as never,
    );

    assertEquals(receivedId, userId);
    assertEquals(receivedData, data);
    assertEquals(receivedOptions, {
      new: true,
      runValidators: true,
      session,
    });
    assertEquals(projection, "-password");
  } finally {
    restore();
  }
});

Deno.test("UserRepository - destroy exclui o usuário e password da resposta", async () => {
  let receivedId: unknown;
  let projection: unknown;

  const restore = replaceUserModel({
    findByIdAndDelete: (id: unknown) => {
      receivedId = id;
      return {
        select: (value: unknown) => {
          projection = value;
          return {
            exec: () => Promise.resolve({ _id: userId }),
          };
        },
      };
    },
  });

  try {
    const repository = new UserRepository();
    await repository.destroy(userId);

    assertEquals(receivedId, userId);
    assertEquals(projection, "-password");
  } finally {
    restore();
  }
});

Deno.test("UserRepository - addTask restringe usuário ativo e usa $addToSet", async () => {
  let filter: unknown;
  let update: unknown;
  let options: unknown;
  const session = { id: "session" };

  const restore = replaceUserModel({
    findOneAndUpdate: (
      receivedFilter: unknown,
      receivedUpdate: unknown,
      receivedOptions: unknown,
    ) => {
      filter = receivedFilter;
      update = receivedUpdate;
      options = receivedOptions;
      return {
        exec: () => Promise.resolve({ _id: userId, active: true }),
      };
    },
  });

  try {
    const repository = new UserRepository();
    await repository.addTask(
      new Types.ObjectId(userId),
      new Types.ObjectId(taskId),
      session as never,
    );

    assertEquals(filter, {
      _id: new Types.ObjectId(userId),
      active: true,
    });
    assertEquals(update, {
      $addToSet: {
        tasks: new Types.ObjectId(taskId),
      },
    });
    assertEquals(options, {
      new: true,
      runValidators: true,
      session,
    });
  } finally {
    restore();
  }
});

Deno.test("UserRepository - consultas nulas e erros são propagados", async () => {
  let mode = "null";

  const restore = replaceUserModel({
    findById: () => ({
      select: () => ({
        exec: () =>
          mode === "null"
            ? Promise.resolve(null)
            : Promise.reject(new Error("Erro ao buscar usuário")),
      }),
    }),
  });

  try {
    const repository = new UserRepository();
    assertEquals(await repository.show(userId), null);

    mode = "error";
    await assertRejects(
      () => repository.show(userId),
      Error,
      "Erro ao buscar usuário",
    );
  } finally {
    restore();
  }
});
