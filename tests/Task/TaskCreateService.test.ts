import { assertEquals, assertRejects } from "@std/assert";
import { Types } from "mongoose";
import { TaskCreateService } from "../../features/api/Tasks/services/TaskCreateService.ts";

const userId = "507f1f77bcf86cd799439011";
const taskId = "507f1f77bcf86cd799439012";

function createData() {
  return {
    title: "Nova tarefa",
    description: "Descrição",
    status: "pending" as const,
    priority: "medium" as const,
    owner: new Types.ObjectId(userId),
    responsible: new Types.ObjectId(userId),
    contributors: [],
  };
}

function createSessionState() {
  const state = {
    withTransactionCalled: false,
    abortCalled: false,
    endCalled: false,
  };

  const session = {
    withTransaction: (callback: () => Promise<unknown>) => {
      state.withTransactionCalled = true;
      return callback().catch((error: unknown) => {
        state.abortCalled = true;
        throw error;
      });
    },
    endSession: () => {
      state.endCalled = true;
      return Promise.resolve();
    },
  };

  return { state, session };
}

Deno.test("TaskCreateService - cria tarefa e associa ao usuário com sucesso", async () => {
  const { state, session } = createSessionState();
  const task = {
    _id: new Types.ObjectId(taskId),
  };
  const stateCalls = {
    taskSession: undefined as unknown,
    userSession: undefined as unknown,
  };

  const taskRepository = {
    create: (_data: unknown, receivedSession: unknown) => {
      stateCalls.taskSession = receivedSession;
      return Promise.resolve(task);
    },
  };
  const userRepository = {
    addTask: (
      _userId: Types.ObjectId,
      _taskId: Types.ObjectId,
      receivedSession: unknown,
    ) => {
      stateCalls.userSession = receivedSession;
      return Promise.resolve({ _id: userId, active: true });
    },
  };

  const service = new TaskCreateService(
    taskRepository as never,
    userRepository as never,
    () => Promise.resolve(session as never),
  );

  const result = await service.exec(createData());

  assertEquals(result, task);
  assertEquals(state.withTransactionCalled, true);
  assertEquals(stateCalls.taskSession, session);
  assertEquals(stateCalls.userSession, session);
  assertEquals(stateCalls.taskSession, stateCalls.userSession);
  assertEquals(state.endCalled, true);
  assertEquals(state.abortCalled, false);
});

Deno.test("TaskCreateService - propaga falha na criação da tarefa", async () => {
  const { state, session } = createSessionState();
  let addTaskCalled = false;

  const taskRepository = {
    create: () => Promise.reject(new Error("Falha ao criar tarefa")),
  };
  const userRepository = {
    addTask: () => {
      addTaskCalled = true;
      return Promise.resolve({ active: true });
    },
  };

  const service = new TaskCreateService(
    taskRepository as never,
    userRepository as never,
    () => Promise.resolve(session as never),
  );

  await assertRejects(
    () => service.exec(createData()),
    Error,
    "Falha ao criar tarefa",
  );
  assertEquals(addTaskCalled, false);
  assertEquals(state.abortCalled, true);
  assertEquals(state.endCalled, true);
});

Deno.test("TaskCreateService - trata criação retornando null", async () => {
  const { state, session } = createSessionState();
  let addTaskCalled = false;

  const taskRepository = {
    create: () => Promise.resolve(null),
  };
  const userRepository = {
    addTask: () => {
      addTaskCalled = true;
      return Promise.resolve({ active: true });
    },
  };

  const service = new TaskCreateService(
    taskRepository as never,
    userRepository as never,
    () => Promise.resolve(session as never),
  );

  await assertRejects(
    () => service.exec(createData()),
    Error,
    "Tarefa não existe",
  );
  assertEquals(addTaskCalled, false);
  assertEquals(state.abortCalled, true);
  assertEquals(state.endCalled, true);
});

Deno.test("TaskCreateService - propaga falha ao associar tarefa ao usuário", async () => {
  const { state, session } = createSessionState();
  const task = { _id: new Types.ObjectId(taskId) };

  const taskRepository = {
    create: () => Promise.resolve(task),
  };
  const userRepository = {
    addTask: () => Promise.reject(new Error("Falha ao associar tarefa")),
  };

  const service = new TaskCreateService(
    taskRepository as never,
    userRepository as never,
    () => Promise.resolve(session as never),
  );

  await assertRejects(
    () => service.exec(createData()),
    Error,
    "Falha ao associar tarefa",
  );
  assertEquals(state.abortCalled, true);
  assertEquals(state.endCalled, true);
});

Deno.test("TaskCreateService - associação retorna usuário inexistente", async () => {
  const { state, session } = createSessionState();
  const task = { _id: new Types.ObjectId(taskId) };

  const service = new TaskCreateService(
    {
      create: () => Promise.resolve(task),
    } as never,
    {
      addTask: () => Promise.resolve(null),
    } as never,
    () => Promise.resolve(session as never),
  );

  await assertRejects(
    () => service.exec(createData()),
    Error,
    "Usuário não esta ativo ou não existe",
  );
  assertEquals(state.abortCalled, true);
  assertEquals(state.endCalled, true);
});

Deno.test("TaskCreateService - associação retorna usuário inativo", async () => {
  const { state, session } = createSessionState();
  const task = { _id: new Types.ObjectId(taskId) };

  const service = new TaskCreateService(
    {
      create: () => Promise.resolve(task),
    } as never,
    {
      addTask: () => Promise.resolve(null),
    } as never,
    () => Promise.resolve(session as never),
  );

  await assertRejects(
    () => service.exec(createData()),
    Error,
    "Usuário não esta ativo ou não existe",
  );
  assertEquals(state.abortCalled, true);
  assertEquals(state.endCalled, true);
});

Deno.test("TaskCreateService - rollback é acionado na segunda operação", async () => {
  const { state, session } = createSessionState();
  const task = { _id: new Types.ObjectId(taskId) };

  const service = new TaskCreateService(
    {
      create: () => Promise.resolve(task),
    } as never,
    {
      addTask: () => Promise.reject(new Error("Erro na associação")),
    } as never,
    () => Promise.resolve(session as never),
  );

  await assertRejects(
    () => service.exec(createData()),
    Error,
    "Erro na associação",
  );
  assertEquals(state.withTransactionCalled, true);
  assertEquals(state.abortCalled, true);
  assertEquals(state.endCalled, true);
});

Deno.test("TaskCreateService - encerra sessão após sucesso", async () => {
  const { state, session } = createSessionState();
  const task = { _id: new Types.ObjectId(taskId) };

  const service = new TaskCreateService(
    {
      create: () => Promise.resolve(task),
    } as never,
    {
      addTask: () => Promise.resolve({ active: true }),
    } as never,
    () => Promise.resolve(session as never),
  );

  await service.exec(createData());

  assertEquals(state.endCalled, true);
  assertEquals(state.abortCalled, false);
});

Deno.test("TaskCreateService - encerra sessão após erro", async () => {
  const { state, session } = createSessionState();

  const service = new TaskCreateService(
    {
      create: () => Promise.reject(new Error("Erro esperado")),
    } as never,
    {
      addTask: () => Promise.resolve({ active: true }),
    } as never,
    () => Promise.resolve(session as never),
  );

  await assertRejects(
    () => service.exec(createData()),
    Error,
    "Erro esperado",
  );

  assertEquals(state.endCalled, true);
  assertEquals(state.abortCalled, true);
});
