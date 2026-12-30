import { assertEquals, assertRejects } from "@std/assert";
import { Types } from "mongoose";
import { Task } from "../../models/MyDatabaseDB/Task/Task.ts";
import { TaskRepository } from "../../models/MyDatabaseDB/Task/TaskRepository.ts";

const userId = "507f1f77bcf86cd799439011";
const taskId = "507f1f77bcf86cd799439012";

function replaceTaskModel(model: unknown): () => void {
  const original = Task.model;
  Object.defineProperty(Task, "model", {
    configurable: true,
    value: model,
  });

  return () => {
    Object.defineProperty(Task, "model", {
      configurable: true,
      value: original,
    });
  };
}

Deno.test("TaskRepository - index filtra por proprietário, responsável e colaboradores", async () => {
  let filter: unknown;
  let sortArgument: unknown;
  let execCalled = false;

  const restore = replaceTaskModel({
    find: (value: unknown) => {
      filter = value;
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
  });

  try {
    const repository = new TaskRepository();
    const result = await repository.index(userId);

    assertEquals(filter, {
      $or: [
        { owner: userId },
        { responsible: userId },
        { contributors: userId },
      ],
    });
    assertEquals(sortArgument, { createdAt: -1 });
    assertEquals(execCalled, true);
    assertEquals(result, []);
  } finally {
    restore();
  }
});

Deno.test("TaskRepository - show restringe tarefa ao usuário relacionado", async () => {
  let filter: unknown;
  let execCalled = false;

  const restore = replaceTaskModel({
    findOne: (value: unknown) => {
      filter = value;
      return {
        exec: () => {
          execCalled = true;
          return Promise.resolve(null);
        },
      };
    },
  });

  try {
    const repository = new TaskRepository();
    const result = await repository.show(taskId, userId);

    assertEquals(filter, {
      _id: taskId,
      $or: [
        { owner: userId },
        { responsible: userId },
        { contributors: userId },
      ],
    });
    assertEquals(execCalled, true);
    assertEquals(result, null);
  } finally {
    restore();
  }
});

Deno.test("TaskRepository - showForUser usa a mesma restrição de acesso", async () => {
  let filter: unknown;

  const restore = replaceTaskModel({
    findOne: (value: unknown) => {
      filter = value;
      return {
        exec: () => Promise.resolve({ _id: taskId }),
      };
    },
  });

  try {
    const repository = new TaskRepository();
    const result = await repository.showForUser(taskId, userId);

    assertEquals(filter, {
      _id: taskId,
      $or: [
        { owner: userId },
        { responsible: userId },
        { contributors: userId },
      ],
    });
    assertEquals((result as unknown as { _id: string })._id, taskId);
  } finally {
    restore();
  }
});

Deno.test("TaskRepository - create encaminha dados e sessão", async () => {
  let receivedDocuments: unknown;
  let receivedOptions: unknown;
  const session = { id: "session" };
  const task = { _id: new Types.ObjectId(taskId), title: "Nova tarefa" };

  const restore = replaceTaskModel({
    create: (documents: unknown, options: unknown) => {
      receivedDocuments = documents;
      receivedOptions = options;
      return Promise.resolve([task]);
    },
  });

  try {
    const repository = new TaskRepository();
    const data = {
      title: "Nova tarefa",
      description: null,
      status: "pending" as const,
      priority: "medium" as const,
      owner: new Types.ObjectId(userId),
      responsible: new Types.ObjectId(userId),
      contributors: [],
    };

    const result = await repository.create(
      data,
      session as never,
    );

    assertEquals(receivedDocuments, [data]);
    assertEquals(receivedOptions, { session });
    assertEquals(result, task);
  } finally {
    restore();
  }
});

Deno.test("TaskRepository - create propaga resultado nulo", async () => {
  const restore = replaceTaskModel({
    create: () => Promise.resolve([]),
  });

  try {
    const repository = new TaskRepository();
    const result = await repository.create({
      title: "Tarefa",
      status: "pending",
      priority: "medium",
      owner: new Types.ObjectId(userId),
      responsible: new Types.ObjectId(userId),
      contributors: [],
    });

    assertEquals(result, undefined);
  } finally {
    restore();
  }
});

Deno.test("TaskRepository - create propaga erros", async () => {
  const restore = replaceTaskModel({
    create: () => Promise.reject(new Error("Erro ao criar tarefa")),
  });

  try {
    const repository = new TaskRepository();
    await assertRejects(
      () =>
        repository.create({
          title: "Tarefa",
          status: "pending",
          priority: "medium",
          owner: new Types.ObjectId(userId),
          responsible: new Types.ObjectId(userId),
          contributors: [],
        }),
      Error,
      "Erro ao criar tarefa",
    );
  } finally {
    restore();
  }
});

Deno.test("TaskRepository - update usa new e runValidators", async () => {
  let receivedId: unknown;
  let receivedData: unknown;
  let receivedOptions: unknown;

  const restore = replaceTaskModel({
    findByIdAndUpdate: (id: unknown, data: unknown, options: unknown) => {
      receivedId = id;
      receivedData = data;
      receivedOptions = options;
      return {
        exec: () => Promise.resolve({ _id: taskId }),
      };
    },
  });

  try {
    const repository = new TaskRepository();
    const data = { title: "Título atualizado" };
    const result = await repository.update(taskId, data);

    assertEquals(receivedId, taskId);
    assertEquals(receivedData, data);
    assertEquals(receivedOptions, {
      new: true,
      runValidators: true,
    });
    assertEquals((result as unknown as { _id: string })._id, taskId);
  } finally {
    restore();
  }
});

Deno.test("TaskRepository - update propaga resultado nulo", async () => {
  const restore = replaceTaskModel({
    findByIdAndUpdate: () => ({
      exec: () => Promise.resolve(null),
    }),
  });

  try {
    const repository = new TaskRepository();
    const result = await repository.update(taskId, { title: "Título" });
    assertEquals(result, null);
  } finally {
    restore();
  }
});

Deno.test("TaskRepository - destroy encaminha o ID", async () => {
  let receivedId: unknown;

  const restore = replaceTaskModel({
    findByIdAndDelete: (id: unknown) => {
      receivedId = id;
      return {
        exec: () => Promise.resolve({ _id: taskId }),
      };
    },
  });

  try {
    const repository = new TaskRepository();
    const result = await repository.destroy(taskId);

    assertEquals(receivedId, taskId);
    assertEquals((result as unknown as { _id: string })._id, taskId);
  } finally {
    restore();
  }
});

Deno.test("TaskRepository - destroy propaga resultado nulo e erro", async () => {
  let mode = "null";
  const restore = replaceTaskModel({
    findByIdAndDelete: () => ({
      exec: () =>
        mode === "null"
          ? Promise.resolve(null)
          : Promise.reject(new Error("Erro ao excluir tarefa")),
    }),
  });

  try {
    const repository = new TaskRepository();
    assertEquals(await repository.destroy(taskId), null);

    mode = "error";
    await assertRejects(
      () => repository.destroy(taskId),
      Error,
      "Erro ao excluir tarefa",
    );
  } finally {
    restore();
  }
});
