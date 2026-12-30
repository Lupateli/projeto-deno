import { assertEquals } from "@std/assert";
import { TaskController } from "../../features/api/Tasks/TaskController.ts";

const userId = "507f1f77bcf86cd799439011";
const taskId = "507f1f77bcf86cd799439012";

// Criação de tarefa com sucesso
Deno.test("Deve criar uma tarefa com sucesso", async () => {
  const fakeService = {
    exec: () =>
      Promise.resolve({
        title: "Estudar Deno",
        description: "Aprender testes",
        status: "pending",
        priority: "medium",
        responsible: userId,
        contributors: [userId],
      }),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "success" as const, task: {} }),
  };

  const fakeDeleteService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;
  let responseData: unknown;

  const response = {
    send_created: (_message: string, data?: unknown) => {
      statusCode = 201;
      responseData = data;
    },
    send_badRequest: () => {
      statusCode = 400;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    body: {
      title: "Estudar Deno",
      description: "Aprender testes",
      status: "pending",
      priority: "medium",
      responsible: userId,
      contributors: [userId],
    },
    user: userId,
  };

  await controller.create(
    request as unknown as Parameters<TaskController["create"]>[0],
    response as unknown as Parameters<TaskController["create"]>[1],
  );

  assertEquals(statusCode, 201);
  assertEquals(
    (responseData as Record<string, unknown>).title,
    "Estudar Deno",
  );
});

// Tentativa de criação sem título
Deno.test("Deve rejeitar tarefa sem título", async () => {
  let serviceCalled = false;

  const fakeService = {
    exec: () => {
      serviceCalled = true;
      return Promise.resolve({});
    },
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "success" as const, task: {} }),
  };

  const fakeDeleteService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;

  const response = {
    send_badRequest: () => {
      statusCode = 400;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    body: {
      description: "Tarefa sem título",
      status: "pending",
      priority: "medium",
      responsible: userId,
      contributors: [userId],
    },
    user: userId,
  };

  await controller.create(
    request as unknown as Parameters<TaskController["create"]>[0],
    response as unknown as Parameters<TaskController["create"]>[1],
  );

  assertEquals(statusCode, 400);
  assertEquals(serviceCalled, false);
});

// Listagem de tarefas
Deno.test("Deve listar tarefas com sucesso", async () => {
  let receivedUserId = "";

  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "success" as const, task: {} }),
  };

  const fakeDeleteService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeIndexService = {
    exec: (userId: string) => {
      receivedUserId = userId;

      return Promise.resolve([
        {
          title: "Tarefa 1",
          description: "Descrição da tarefa 1",
          status: "pending",
          priority: "medium"
        },
        {
          title: "Tarefa 2",
          description: "Descrição da tarefa 2",
          status: "pending",
          priority: "medium"
        },
      ]);
    },
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;
  let responseData: unknown;

  const response = {
    send_ok: (_message: string, data?: unknown) => {
      statusCode = 200;
      responseData = data;
    },
    send_badRequest: () => {
      statusCode = 400;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    user: userId,
  };

  await controller.index(
    request as unknown as Parameters<TaskController["index"]>[0],
    response as unknown as Parameters<TaskController["index"]>[1],
  );

  assertEquals(statusCode, 200);
  assertEquals(receivedUserId, userId);
  assertEquals((responseData as Array<Record<string, unknown>>).length, 2);
});

// Falha ao listar tarefas
Deno.test("Deve retornar erro ao falhar na listagem de tarefas", async () => {
  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "success" as const, task: {} }),
  };

  const fakeDeleteService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeIndexService = {
    exec: () => Promise.reject(new Error("Erro simulado")),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;

  const response = {
    send_ok: () => {
      statusCode = 200;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    user: userId,
  };

  await controller.index(
    request as unknown as Parameters<TaskController["index"]>[0],
    response as unknown as Parameters<TaskController["index"]>[1],
  );

  assertEquals(statusCode, 500);
});

// Consulta de tarefa com sucesso
Deno.test("Deve consultar uma tarefa com sucesso", async () => {
  let receivedId = "";
  let receivedUserId = "";

  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "success" as const, task: {} }),
  };

  const fakeDeleteService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: (id: string, userId: string) => {
      receivedId = id;
      receivedUserId = userId;

      return Promise.resolve({
        title: "Estudar Deno",
        description: "Aprender testes",
        status: "pending",
        priority: "medium"
      });
    },
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;
  let responseData: unknown;

  const response = {
    send_ok: (_message: string, data?: unknown) => {
      statusCode = 200;
      responseData = data;
    },
    send_notFound: () => {
      statusCode = 404;
    },
    send_badRequest: () => {
      statusCode = 400;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    params: { id: taskId },
    user: userId,
  };

  await controller.show(
    request as unknown as Parameters<TaskController["show"]>[0],
    response as unknown as Parameters<TaskController["show"]>[1],
  );

  assertEquals(statusCode, 200);
  assertEquals(receivedId, taskId);
  assertEquals(receivedUserId, userId);
  assertEquals((responseData as Record<string, unknown>).title, "Estudar Deno");
});

// Consulta de tarefa inexistente
Deno.test("Deve retornar 404 quando a tarefa não existir na consulta", async () => {
  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "success" as const, task: {} }),
  };

  const fakeDeleteService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: (_id: string, _userId: string) => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;

  const response = {
    send_ok: () => {
      statusCode = 200;
    },
    send_notFound: () => {
      statusCode = 404;
    },
    send_badRequest: () => {
      statusCode = 400;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    params: { id: taskId },
    user: userId,
  };

  await controller.show(
    request as unknown as Parameters<TaskController["show"]>[0],
    response as unknown as Parameters<TaskController["show"]>[1],
  );

  assertEquals(statusCode, 404);
});

// Atualização de tarefa com sucesso
Deno.test("Deve atualizar uma tarefa com sucesso", async () => {
  let serviceCalled = false;
  let receivedId = "";
  let receivedUserId = "";
  let receivedData: Record<string, unknown> = {};

  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: (
      id: string,
      receivedUser: string,
      data: Record<string, unknown>,
    ) => {
      serviceCalled = true;
      receivedId = id;
      receivedUserId = receivedUser;
      receivedData = { ...data };

      return Promise.resolve({
        status: "success" as const,
        task: {
          title: "Novo título",
          status: "completed",
          priority: "low"
        },
      });
    },
  };

  const fakeDeleteService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;
  let responseData: unknown;

  const response = {
    send_ok: (_message: string, data?: unknown) => {
      statusCode = 200;
      responseData = data;
    },
    send_badRequest: () => {
      statusCode = 400;
    },
    send_notFound: () => {
      statusCode = 404;
    },
    send_forbidden: () => {
      statusCode = 403;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    params: { id: taskId },
    user: userId,
    body: {
      title: "Novo título",
      status: "completed",
      priority: "medium"
    },
  };

  await controller.update(
    request as unknown as Parameters<TaskController["update"]>[0],
    response as unknown as Parameters<TaskController["update"]>[1],
  );

  assertEquals(statusCode, 200);
  assertEquals(serviceCalled, true);
  assertEquals(receivedId, taskId);
  assertEquals(receivedUserId, userId);
  assertEquals(receivedData.title, "Novo título");
  assertEquals(receivedData.status, "completed");

  assertEquals(
    (responseData as Record<string, unknown>).title,
    "Novo título",
  );
});

// Atualização com ID inválido
Deno.test("Deve rejeitar atualização com ID inválido", async () => {
  let serviceCalled = false;

  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () => {
      serviceCalled = true;
      return Promise.resolve({
        status: "success" as const,
        task: {},
      });
    },
  };

  const fakeDeleteService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;

  const response = {
    send_badRequest: () => {
      statusCode = 400;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    params: { id: "id-invalido" },
    user: userId,
    body: { title: "Novo título" },
  };

  await controller.update(
    request as unknown as Parameters<TaskController["update"]>[0],
    response as unknown as Parameters<TaskController["update"]>[1],
  );

  assertEquals(statusCode, 400);
  assertEquals(serviceCalled, false);
});

// Atualização sem campos
Deno.test("Deve rejeitar atualização sem campos", async () => {
  let serviceCalled = false;

  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () => {
      serviceCalled = true;
      return Promise.resolve({
        status: "success" as const,
        task: {},
      });
    },
  };

  const fakeDeleteService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;

  const response = {
    send_badRequest: () => {
      statusCode = 400;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    params: { id: taskId },
    user: userId,
    body: {},
  };

  await controller.update(
    request as unknown as Parameters<TaskController["update"]>[0],
    response as unknown as Parameters<TaskController["update"]>[1],
  );

  assertEquals(statusCode, 400);
  assertEquals(serviceCalled, false);
});

// Tarefa não encontrada na atualização
Deno.test("Deve retornar 404 quando a tarefa não existir na atualização", async () => {
  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "not_found" as const }),
  };

  const fakeDeleteService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;

  const response = {
    send_ok: () => {
      statusCode = 200;
    },
    send_notFound: () => {
      statusCode = 404;
    },
    send_badRequest: () => {
      statusCode = 400;
    },
    send_forbidden: () => {
      statusCode = 403;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    params: { id: taskId },
    user: userId,
    body: { title: "Tarefa inexistente" },
  };

  await controller.update(
    request as unknown as Parameters<TaskController["update"]>[0],
    response as unknown as Parameters<TaskController["update"]>[1],
  );

  assertEquals(statusCode, 404);
});

// Usuário sem permissão para atualizar
Deno.test("Deve retornar 403 quando o usuário não tiver permissão", async () => {
  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "forbidden" as const }),
  };

  const fakeDeleteService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;

  const response = {
    send_ok: () => {
      statusCode = 200;
    },
    send_notFound: () => {
      statusCode = 404;
    },
    send_badRequest: () => {
      statusCode = 400;
    },
    send_forbidden: () => {
      statusCode = 403;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    params: { id: taskId },
    user: userId,
    body: { title: "Tentativa de alteração" },
  };

  await controller.update(
    request as unknown as Parameters<TaskController["update"]>[0],
    response as unknown as Parameters<TaskController["update"]>[1],
  );

  assertEquals(statusCode, 403);
});

// Proprietário pode excluir uma tarefa
Deno.test("Owner deve conseguir excluir uma tarefa", async () => {
  let serviceCalled = false;
  let receivedId = "";
  let receivedUserId = "";

  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeDeleteService = {
    exec: (id: string, userId: string) => {
      serviceCalled = true;
      receivedId = id;
      receivedUserId = userId;

      return Promise.resolve({
        status: "success" as const,
        task: {
          title: "Tarefa excluída",
        },
      });
    },
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;
  let responseData: unknown;

  const response = {
    send_ok: (_message: string, data?: unknown) => {
      statusCode = 200;
      responseData = data;
    },
    send_badRequest: () => {
      statusCode = 400;
    },
    send_notFound: () => {
      statusCode = 404;
    },
    send_forbidden: () => {
      statusCode = 403;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    params: { id: taskId },
    user: userId,
  };

  await controller.destroy(
    request as unknown as Parameters<TaskController["destroy"]>[0],
    response as unknown as Parameters<TaskController["destroy"]>[1],
  );

  assertEquals(statusCode, 200);
  assertEquals(serviceCalled, true);
  assertEquals(receivedId, taskId);
  assertEquals(receivedUserId, userId);

  assertEquals(
    (responseData as Record<string, unknown>).title,
    "Tarefa excluída",
  );
});

// ID inválido da tarefa de exclusão
Deno.test("Deve rejeitar exclusão com ID inválido", async () => {
  let serviceCalled = false;

  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeDeleteService = {
    exec: () => {
      serviceCalled = true;

      return Promise.resolve({
        status: "success" as const,
        task: {},
      });
    },
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;

  const response = {
    send_badRequest: () => {
      statusCode = 400;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    params: { id: "id-invalido" },
    user: userId,
  };

  await controller.destroy(
    request as unknown as Parameters<TaskController["destroy"]>[0],
    response as unknown as Parameters<TaskController["destroy"]>[1],
  );

  assertEquals(statusCode, 400);
  assertEquals(serviceCalled, false);
});

// Usuário não autenticado não pode deletar tarefa
Deno.test("Deve rejeitar exclusão com usuário não autenticado", async () => {
  let serviceCalled = false;

  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeDeleteService = {
    exec: () => {
      serviceCalled = true;

      return Promise.resolve({
        status: "success" as const,
        task: {},
      });
    },
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;

  const response = {
    send_badRequest: () => {
      statusCode = 400;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    params: { id: taskId },
    user: null,
  };

  await controller.destroy(
    request as unknown as Parameters<TaskController["destroy"]>[0],
    response as unknown as Parameters<TaskController["destroy"]>[1],
  );

  assertEquals(statusCode, 400);
  assertEquals(serviceCalled, false);
});

// Tarefa não encontrada na exclusão
Deno.test("Deve retornar 404 quando a tarefa não for encontrada", async () => {
  let statusCode = 0;
  let serviceCalled = false;

  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeDeleteService = {
    exec: () => {
      serviceCalled = true;

      return Promise.resolve({
        status: "not_found" as const,
      });
    },
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  const response = {
    send_badRequest: () => {
      statusCode = 400;
    },
    send_notFound: () => {
      statusCode = 404;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    params: { id: taskId },
    user: userId,
  };

  await controller.destroy(
    request as unknown as Parameters<TaskController["destroy"]>[0],
    response as unknown as Parameters<TaskController["destroy"]>[1],
  );

  assertEquals(statusCode, 404);
  assertEquals(serviceCalled, true);
});

// Usuário não tem autorização para deletar uma tarefa
Deno.test("Deve retornar 403 quando o usuário não tem permissão para excluir", async () => {
  let statusCode = 0;
  let serviceCalled = false;

  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () =>
      Promise.resolve({
        status: "success" as const,
        task: {},
      }),
  };

  const fakeDeleteService = {
    exec: () => {
      serviceCalled = true;

      return Promise.resolve({
        status: "forbidden" as const,
      });
    },
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  const response = {
    send_forbidden: () => {
      statusCode = 403;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    params: { id: taskId },
    user: userId,
  };

  await controller.destroy(
    request as unknown as Parameters<TaskController["destroy"]>[0],
    response as unknown as Parameters<TaskController["destroy"]>[1],
  );

  assertEquals(statusCode, 403);
  assertEquals(serviceCalled, true);
});

// Usuário não vê lista de tarefas se não estiver autenticado
Deno.test("Deve rejeitar listagem sem usuário autenticado", async () => {
  let serviceCalled = false;

  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "success" as const, task: {} }),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "success" as const, task: {} }),
  };

  const fakeIndexService = {
    exec: () => {
      serviceCalled = true;
      return Promise.resolve([]);
    },
  };

  const fakeShowService = {
    exec: () => Promise.resolve(null),
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;

  const response = {
    send_badRequest: () => {
      statusCode = 400;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {};

  await controller.index(
    request as unknown as Parameters<TaskController["index"]>[0],
    response as unknown as Parameters<TaskController["index"]>[1],
  );

  assertEquals(statusCode, 400);
  assertEquals(serviceCalled, false);
});

// Usuário não consulta tarefa se não estiver autenticado
Deno.test("Deve rejeitar consulta sem usuário autenticado", async () => {
  let serviceCalled = false;

  const fakeService = {
    exec: () => Promise.resolve({}),
  };

  const fakeUpdateService = {
    exec: () => Promise.resolve({ status: "success" as const, task: {} }),
  };

  const fakeDeleteService = {
    exec: () => Promise.resolve({ status: "success" as const, task: {} }),
  };

  const fakeIndexService = {
    exec: () => Promise.resolve([]),
  };

  const fakeShowService = {
    exec: () => {
      serviceCalled = true;
      return Promise.resolve(null);
    },
  };

  const controller = new TaskController(
    fakeIndexService,
    fakeShowService,
    fakeService,
    fakeUpdateService,
    fakeDeleteService,
  );

  let statusCode = 0;

  const response = {
    send_badRequest: () => {
      statusCode = 400;
    },
    send_internalServerError: () => {
      statusCode = 500;
    },
  };

  const request = {
    params: { id: taskId },
  };

  await controller.show(
    request as unknown as Parameters<TaskController["show"]>[0],
    response as unknown as Parameters<TaskController["show"]>[1],
  );

  assertEquals(statusCode, 400);
  assertEquals(serviceCalled, false);
});
