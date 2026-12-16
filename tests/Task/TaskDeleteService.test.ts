import { assertEquals } from "@std/assert";
import { Types } from "mongoose";
import { TaskDeleteService } from "../../features/api/Tasks/services/TaskDeleteService.ts";

const userId = "507f1f77bcf86cd799439011";
const taskId = "507f1f77bcf86cd799439012";

// proprietário pode excluir tarefa
Deno.test("O Proprietário deve conseguir excluir uma tarefa", async () => {
  const fakeTask = {
    title: "Tarefa de teste",
    description: "Descrição da tarefa",
    status: "pending" as const,
    owner: new Types.ObjectId(userId),
    responsible: new Types.ObjectId("507f1f77bcf86cd799439013"),
    contributors: [],
  };

  let repositoryDeleteCalled = false;

  const fakeRepository = {
    show: () => Promise.resolve(fakeTask),

    destroy: () => {
      repositoryDeleteCalled = true;

      return Promise.resolve({
        ...fakeTask,
      });
    },
  };

  const service = new TaskDeleteService(fakeRepository);

  const result = await service.exec(taskId, userId);

  assertEquals(result.status, "success");
  assertEquals(repositoryDeleteCalled, true);
});

// responsavel não pode excluir tarefa
Deno.test("O Responsavel não deve conseguir excluir uma tarefa", async () => {
  const fakeTask = {
    title: "Tarefa de teste",
    description: "Descrição da tarefa",
    status: "pending" as const,
    owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
    responsible: new Types.ObjectId(userId),
    contributors: [],
  };

  let repositoryDeleteCalled = false;

  const fakeRepository = {
    show: () => Promise.resolve(fakeTask),

    destroy: () => {
      repositoryDeleteCalled = true;

      return Promise.resolve({
        ...fakeTask,
      });
    },
  };

  const service = new TaskDeleteService(fakeRepository);

  const result = await service.exec(taskId, userId);

  assertEquals(result.status, "forbidden");
  assertEquals(repositoryDeleteCalled, false);
});

// contributor não pode excluir tarefa
Deno.test("O Contributor não deve conseguir excluir uma tarefa", async () => {
  const fakeTask = {
    title: "Tarefa de teste",
    description: "Descrição da tarefa",
    status: "pending" as const,
    owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
    responsible: new Types.ObjectId("507f1f77bcf86cd799439013"),
    contributors: [new Types.ObjectId(userId)],
  };

  let repositoryDeleteCalled = false;

  const fakeRepository = {
    show: () => Promise.resolve(fakeTask),

    destroy: () => {
      repositoryDeleteCalled = true;

      return Promise.resolve({
        ...fakeTask,
      });
    },
  };

  const service = new TaskDeleteService(fakeRepository);

  const result = await service.exec(taskId, userId);

  assertEquals(result.status, "forbidden");
  assertEquals(repositoryDeleteCalled, false);
});

// Usuario comum não pode excluir tarefa
Deno.test("O Usuario comum não deve conseguir excluir uma tarefa", async () => {
  const fakeTask = {
    title: "Tarefa de teste",
    description: "Descrição da tarefa",
    status: "pending" as const,
    owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
    responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
    contributors: [new Types.ObjectId("507f1f77bcf86cd799439016")],
  };

  let repositoryDeleteCalled = false;

  const fakeRepository = {
    show: () => Promise.resolve(fakeTask),

    destroy: () => {
      repositoryDeleteCalled = true;

      return Promise.resolve({
        ...fakeTask,
      });
    },
  };

  const service = new TaskDeleteService(fakeRepository);

  const result = await service.exec(taskId, userId);

  assertEquals(result.status, "forbidden");
  assertEquals(repositoryDeleteCalled, false);
});

// Tarefa inexistente
Deno.test("Deve retornar que não encontrou tarefa inexistente", async () => {
  const fakeTask = {
    title: "Tarefa de teste",
    description: "Descrição da tarefa",
    status: "pending" as const,
    owner: new Types.ObjectId(userId),
    responsible: new Types.ObjectId("507f1f77bcf86cd799439013"),
    contributors: [],
  };

  let repositoryDeleteCalled = false;

  const fakeRepository = {
    show: () => Promise.resolve(null),

    destroy: () => {
      repositoryDeleteCalled = true;

      return Promise.resolve({
        ...fakeTask,
      });
    },
  };

  const service = new TaskDeleteService(fakeRepository);

  const result = await service.exec(taskId, userId);

  assertEquals(result.status, "not_found");
  assertEquals(repositoryDeleteCalled, false);
});

// Tarefa não excluida
Deno.test("Deve retornar que não deletou a tarefa", async () => {
  const fakeTask = {
    title: "Tarefa de teste",
    description: "Descrição da tarefa",
    status: "pending" as const,
    owner: new Types.ObjectId(userId),
    responsible: new Types.ObjectId("507f1f77bcf86cd799439013"),
    contributors: [],
  };

  let repositoryDeleteCalled = false;

  const fakeRepository = {
    show: () => Promise.resolve(fakeTask),

    destroy: () => {
      repositoryDeleteCalled = true;

      return Promise.resolve(null);
    },
  };

  const service = new TaskDeleteService(fakeRepository);

  const result = await service.exec(taskId, userId);

  assertEquals(result.status, "not_found");
  assertEquals(repositoryDeleteCalled, true);
});
