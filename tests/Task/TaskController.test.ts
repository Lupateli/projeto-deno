import { assertEquals } from "@std/assert";
import { TaskController } from "../../features/api/Tasks/TaskController.ts";

const userId = "507f1f77bcf86cd799439011";
const taskId = "507f1f77bcf86cd799439012";

// TESTE 1 - Criação de tarefa com sucesso
Deno.test("Deve criar uma tarefa com sucesso", async () => {

    const fakeService = {
        exec: async () => ({
            title: "Estudar Deno",
            description: "Aprender testes",
            status: "pending",
            responsible: userId,
            contributors: [userId]
        })
    };

    const fakeRepository = {
        index: async () => [],
        show: async () => null
    };

    const fakeUpdateService = {
        exec: async () => ({ status: "success" as const, task: {} })
    };

    const controller = new TaskController(
        fakeRepository,
        fakeService,
        fakeUpdateService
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
        }
    };

    const request = {
        body: {
            title: "Estudar Deno",
            description: "Aprender testes",
            status: "pending",
            responsible: userId,
            contributors: [userId]
        },
        user: userId
    };

    await controller.create(
        request as unknown as Parameters<TaskController["create"]>[0],
        response as unknown as Parameters<TaskController["create"]>[1]
    );

    assertEquals(statusCode, 201);
    assertEquals(
        (responseData as Record<string, unknown>).title,
        "Estudar Deno"
    );
});


// TESTE 2 - Tentativa de criação sem título
Deno.test("Deve rejeitar tarefa sem título", async () => {

    let serviceCalled = false;

    const fakeService = {
        exec: async () => {
            serviceCalled = true;
            return {};
        }
    };

    const fakeRepository = {
        index: async () => [],
        show: async () => null
    };

    const fakeUpdateService = {
        exec: async () => ({ status: "success" as const, task: {} })
    };

    const controller = new TaskController(
        fakeRepository,
        fakeService,
        fakeUpdateService
    );

    let statusCode = 0;

    const response = {
        send_badRequest: () => {
            statusCode = 400;
        },
        send_internalServerError: () => {
            statusCode = 500;
        }
    };

    const request = {
        body: {
            description: "Tarefa sem título",
            status: "pending",
            responsible: userId,
            contributors: [userId]
        },
        user: userId
    };

    await controller.create(
        request as unknown as Parameters<TaskController["create"]>[0],
        response as unknown as Parameters<TaskController["create"]>[1]
    );

    assertEquals(statusCode, 400);
    assertEquals(serviceCalled, false);
});


// TESTE 3 - Listagem de tarefas
Deno.test("Deve listar tarefas com sucesso", async () => {

    const fakeRepository = {
        index: async () => [
            {
                title: "Tarefa 1",
                description: "Descrição da tarefa 1",
                status: "pending"
            },
            {
                title: "Tarefa 2",
                description: "Descrição da tarefa 2",
                status: "pending"
            }
        ],
        show: async () => null
    };

    const fakeService = {
        exec: async () => ({})
    };

    const fakeUpdateService = {
        exec: async () => ({ status: "success" as const, task: {} })
    };

    const controller = new TaskController(
        fakeRepository,
        fakeService,
        fakeUpdateService
    );

    let statusCode = 0;
    let responseData: unknown;

    const response = {
        send_ok: (_message: string, data?: unknown) => {
            statusCode = 200;
            responseData = data;
        }
    };

    await controller.index(
        {} as unknown as Parameters<TaskController["index"]>[0],
        response as unknown as Parameters<TaskController["index"]>[1]
    );

    assertEquals(statusCode, 200);
    assertEquals(
        (responseData as Array<Record<string, unknown>>).length,
        2
    );
});


// TESTE 4 - Falha ao listar tarefas
Deno.test("Deve retornar erro ao falhar na listagem de tarefas", async () => {

    const fakeRepository = {
        index: async () => {
            throw new Error("Erro simulado");
        },
        show: async () => null
    };

    const fakeService = {
        exec: async () => ({})
    };

    const fakeUpdateService = {
        exec: async () => ({ status: "success" as const, task: {} })
    };

    const controller = new TaskController(
        fakeRepository,
        fakeService,
        fakeUpdateService
    );

    let statusCode = 0;

    const response = {
        send_internalServerError: () => {
            statusCode = 500;
        }
    };

    await controller.index(
        {} as unknown as Parameters<TaskController["index"]>[0],
        response as unknown as Parameters<TaskController["index"]>[1]
    );

    assertEquals(statusCode, 500);
});


// TESTE 5 - Atualização de tarefa com sucesso
Deno.test("Deve atualizar uma tarefa com sucesso", async () => {

    let serviceCalled = false;
    let receivedId = "";
    let receivedUserId = "";
    let receivedData: Record<string, unknown> = {};

    const fakeRepository = {
        index: async () => [],
        show: async () => null
    };

    const fakeService = {
        exec: async () => ({})
    };

    const fakeUpdateService = {
        exec: async (
            id: string,
            receivedUser: string,
            data: Record<string, unknown>
        ) => {
            serviceCalled = true;
            receivedId = id;
            receivedUserId = receivedUser;
            receivedData = { ...data };

            return {
                status: "success" as const,
                task: {
                    title: "Novo título",
                    status: "completed"
                }
            };
        }
    };

    const controller = new TaskController(
        fakeRepository,
        fakeService,
        fakeUpdateService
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
        }
    };

    const request = {
        params: { id: taskId },
        user: userId,
        body: {
            title: "Novo título",
            status: "completed"
        }
    };

    await controller.update(
        request as unknown as Parameters<TaskController["update"]>[0],
        response as unknown as Parameters<TaskController["update"]>[1]
    );

    assertEquals(statusCode, 200);
    assertEquals(serviceCalled, true);
    assertEquals(receivedId, taskId);
    assertEquals(receivedUserId, userId);
    assertEquals(receivedData.title, "Novo título");
    assertEquals(receivedData.status, "completed");

    assertEquals(
        (responseData as Record<string, unknown>).title,
        "Novo título"
    );
});


// TESTE 6 - Atualização com ID inválido
Deno.test("Deve rejeitar atualização com ID inválido", async () => {

    let serviceCalled = false;

    const fakeRepository = {
        index: async () => [],
        show: async () => null
    };

    const fakeService = {
        exec: async () => ({})
    };

    const fakeUpdateService = {
        exec: async () => {
            serviceCalled = true;
            return { status: "success" as const, task: {} };
        }
    };

    const controller = new TaskController(
        fakeRepository,
        fakeService,
        fakeUpdateService
    );

    let statusCode = 0;

    const response = {
        send_badRequest: () => {
            statusCode = 400;
        },
        send_internalServerError: () => {
            statusCode = 500;
        }
    };

    const request = {
        params: { id: "id-invalido" },
        user: userId,
        body: { title: "Novo título" }
    };

    await controller.update(
        request as unknown as Parameters<TaskController["update"]>[0],
        response as unknown as Parameters<TaskController["update"]>[1]
    );

    assertEquals(statusCode, 400);
    assertEquals(serviceCalled, false);
});


// TESTE 7 - Atualização sem campos
Deno.test("Deve rejeitar atualização sem campos", async () => {

    let serviceCalled = false;

    const fakeRepository = {
        index: async () => [],
        show: async () => null
    };

    const fakeService = {
        exec: async () => ({})
    };

    const fakeUpdateService = {
        exec: async () => {
            serviceCalled = true;
            return { status: "success" as const, task: {} };
        }
    };

    const controller = new TaskController(
        fakeRepository,
        fakeService,
        fakeUpdateService
    );

    let statusCode = 0;

    const response = {
        send_badRequest: () => {
            statusCode = 400;
        },
        send_internalServerError: () => {
            statusCode = 500;
        }
    };

    const request = {
        params: { id: taskId },
        user: userId,
        body: {}
    };

    await controller.update(
        request as unknown as Parameters<TaskController["update"]>[0],
        response as unknown as Parameters<TaskController["update"]>[1]
    );

    assertEquals(statusCode, 400);
    assertEquals(serviceCalled, false);
});


// TESTE 8 - Tarefa não encontrada na atualização
Deno.test("Deve retornar 404 quando a tarefa não existir na atualização", async () => {

    const fakeRepository = {
        index: async () => [],
        show: async () => null
    };

    const fakeService = {
        exec: async () => ({})
    };

    const fakeUpdateService = {
        exec: async () => ({ status: "not_found" as const })
    };

    const controller = new TaskController(
        fakeRepository,
        fakeService,
        fakeUpdateService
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
        }
    };

    const request = {
        params: { id: taskId },
        user: userId,
        body: { title: "Tarefa inexistente" }
    };

    await controller.update(
        request as unknown as Parameters<TaskController["update"]>[0],
        response as unknown as Parameters<TaskController["update"]>[1]
    );

    assertEquals(statusCode, 404);
});


// TESTE 9 - Usuário sem permissão para atualizar
Deno.test("Deve retornar 403 quando o usuário não tiver permissão", async () => {

    const fakeRepository = {
        index: async () => [],
        show: async () => null
    };

    const fakeService = {
        exec: async () => ({})
    };

    const fakeUpdateService = {
        exec: async () => ({ status: "forbidden" as const })
    };

    const controller = new TaskController(
        fakeRepository,
        fakeService,
        fakeUpdateService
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
        }
    };

    const request = {
        params: { id: taskId },
        user: userId,
        body: { title: "Tentativa de alteração" }
    };

    await controller.update(
        request as unknown as Parameters<TaskController["update"]>[0],
        response as unknown as Parameters<TaskController["update"]>[1]
    );

    assertEquals(statusCode, 403);
});
