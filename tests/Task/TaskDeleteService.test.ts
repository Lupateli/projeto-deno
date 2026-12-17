import { assertEquals, assertRejects } from "@std/assert";
import { Types } from "mongoose";
import type { ClientSession } from "mongoose";
import { TaskDeleteService } from "../../features/api/Tasks/services/TaskDeleteService.ts";

const userId = "507f1f77bcf86cd799439011";
const otherUserId = "507f1f77bcf86cd799439013";
const taskId = "507f1f77bcf86cd799439012";

interface FakeTask {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  responsible: Types.ObjectId;
  contributors: Types.ObjectId[];
}

function createFakeTask(
  ownerId = userId,
  responsibleId = otherUserId,
  contributors: Types.ObjectId[] = [],
): FakeTask {
  return {
    _id: new Types.ObjectId(taskId),
    owner: new Types.ObjectId(ownerId),
    responsible: new Types.ObjectId(responsibleId),
    contributors,
  };
}

function createHarness(
  task: FakeTask | null,
  deletedTask: unknown = task,
) {
  let repositoryDeleteCalled = false;
  let removeTaskCalled = false;
  let sessionEnded = false;
  let transactionCalled = false;

  let receivedUserId: Types.ObjectId | undefined;
  let receivedTaskId: Types.ObjectId | undefined;
  let receivedSession: ClientSession | undefined;

  const fakeSession = {
    withTransaction: async (
      callback: (session: ClientSession) => Promise<unknown>,
    ) => {
      transactionCalled = true;
      await callback(fakeSession as unknown as ClientSession);
    },
    endSession: () => {
      sessionEnded = true;
      return Promise.resolve()
    },
  } as unknown as ClientSession;

  const fakeTaskRepository = {
    show: (_id: string, _userId: string) => Promise.resolve(task),

    destroy: (
      _id: string,
      _session?: ClientSession,
    ) => {
      repositoryDeleteCalled = true;
      return Promise.resolve(deletedTask);
    },
  };

  const fakeUserRepository = {
    removeTask: (
      receivedOwnerId: Types.ObjectId,
      receivedTaskObjectId: Types.ObjectId,
      session?: ClientSession,
    ) => {
      removeTaskCalled = true;
      receivedUserId = receivedOwnerId;
      receivedTaskId = receivedTaskObjectId;
      receivedSession = session;
      return Promise.resolve({});
    },
  };

  const service = new TaskDeleteService(
    fakeTaskRepository,
    fakeUserRepository,
    () => Promise.resolve(fakeSession),
  );

  return {
    service,
    get repositoryDeleteCalled() {
      return repositoryDeleteCalled;
    },
    get removeTaskCalled() {
      return removeTaskCalled;
    },
    get sessionEnded() {
      return sessionEnded;
    },
    get transactionCalled() {
      return transactionCalled;
    },
    get receivedUserId() {
      return receivedUserId;
    },
    get receivedTaskId() {
      return receivedTaskId;
    },
    get receivedSession() {
      return receivedSession;
    },
    fakeSession,
  };
}

// Proprietário pode excluir tarefa e remover sua referência do usuário.
Deno.test("O proprietário deve conseguir excluir uma tarefa", async () => {
  const fakeTask = createFakeTask();
  const harness = createHarness(fakeTask);

  const result = await harness.service.exec(taskId, userId);

  assertEquals(result.status, "success");
  assertEquals(harness.repositoryDeleteCalled, true);
  assertEquals(harness.removeTaskCalled, true);
  assertEquals(harness.transactionCalled, true);
  assertEquals(harness.sessionEnded, true);

  assertEquals(
    harness.receivedUserId?.toString(),
    fakeTask.owner.toString(),
  );

  assertEquals(
    harness.receivedTaskId?.toString(),
    fakeTask._id.toString(),
  );

  assertEquals(harness.receivedSession, harness.fakeSession);
});

// Responsável não pode excluir tarefa.
Deno.test("O responsável não deve conseguir excluir uma tarefa", async () => {
  const fakeTask = createFakeTask(otherUserId, userId);
  const harness = createHarness(fakeTask);

  const result = await harness.service.exec(taskId, userId);

  assertEquals(result.status, "forbidden");
  assertEquals(harness.repositoryDeleteCalled, false);
  assertEquals(harness.removeTaskCalled, false);
  assertEquals(harness.transactionCalled, false);
});

// Contributor não pode excluir tarefa.
Deno.test("O contributor não deve conseguir excluir uma tarefa", async () => {
  const fakeTask = createFakeTask(
    otherUserId,
    otherUserId,
    [new Types.ObjectId(userId)],
  );

  const harness = createHarness(fakeTask);

  const result = await harness.service.exec(taskId, userId);

  assertEquals(result.status, "forbidden");
  assertEquals(harness.repositoryDeleteCalled, false);
  assertEquals(harness.removeTaskCalled, false);
  assertEquals(harness.transactionCalled, false);
});

// Usuário comum não pode excluir tarefa.
Deno.test("O usuário comum não deve conseguir excluir uma tarefa", async () => {
  const fakeTask = createFakeTask(
    otherUserId,
    "507f1f77bcf86cd799439014",
    [new Types.ObjectId("507f1f77bcf86cd799439016")],
  );

  const harness = createHarness(fakeTask);

  const result = await harness.service.exec(taskId, userId);

  assertEquals(result.status, "forbidden");
  assertEquals(harness.repositoryDeleteCalled, false);
  assertEquals(harness.removeTaskCalled, false);
});

// Tarefa inexistente.
Deno.test("Deve retornar que não encontrou tarefa inexistente", async () => {
  const harness = createHarness(null);

  const result = await harness.service.exec(taskId, userId);

  assertEquals(result.status, "not_found");
  assertEquals(harness.repositoryDeleteCalled, false);
  assertEquals(harness.removeTaskCalled, false);
  assertEquals(harness.transactionCalled, false);
});

// Falha ao excluir a tarefa deve interromper a transação.
Deno.test("Deve lançar erro quando não conseguir excluir a tarefa", async () => {
  const fakeTask = createFakeTask();
  const harness = createHarness(fakeTask, null);

  await assertRejects(
    () => harness.service.exec(taskId, userId),
    Error,
    "Não foi possível excluir a tarefa.",
  );

  assertEquals(harness.repositoryDeleteCalled, true);
  assertEquals(harness.removeTaskCalled, false);
  assertEquals(harness.transactionCalled, true);
  assertEquals(harness.sessionEnded, true);
});
