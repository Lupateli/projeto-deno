
import { assertEquals } from "@std/assert";
import { TaskController } from "../features/api/Tasks/TaskController.ts";

// Teste 1 -Criação de tarefa com sucesso
Deno.test("Deve criar uma tarefa com sucesso", async () => {

    // Cria um Service falso
    const fakeService = {
        exec: async () => ({
            title: "Estudar Deno",
            description: "Aprender testes",
            status: "pending",
            responsible: "507f1f77bcf86cd799439011",
            contributors: ["507f1f77bcf86cd799439011"]
        })
    };

    // Cria um Repository falso
    const fakeRepository = {
        index: async () => []
    };

    // Criamos o Controller com as dependências falsas
    const controller = new TaskController(
        fakeRepository,
        fakeService
    );

    // Variáveis para guardar a resposta
    let statusCode = 0;
    let responseData: unknown;

    // Simula o Response do Express
    const response = {
        send_created: (_message: string, data: unknown) => {
            statusCode = 201;
            responseData = data;
            return response;
        },

        send_badRequest: () => {
            statusCode = 400;
            return response;
        },

        send_internalServerError: () => {
            statusCode = 500;
            return response;
        }
    };

    // Simula a requisição
    const request = {
        body: {
            title: "Estudar Deno",
            description: "Aprender testes",
            status: "pending",
            responsible: "507f1f77bcf86cd799439011",
            contributors: ["507f1f77bcf86cd799439011"]
        }
    };

    // Executa o método do Controller
    await controller.create(
        request as unknown as Parameters<TaskController["create"]>[0],
        response as unknown as Parameters<TaskController["create"]>[1]    
    );

    // Verifica o resultado
    assertEquals(statusCode, 201);
    assertEquals(
        (responseData as Record<string, unknown>).title,
        "Estudar Deno"
    );
});


// Teste 2 -Tentativa de criação sem título
Deno.test("Deve rejeitar tarefa sem título", async () => {

    // Cria um Service falso
    let serviceCalled = false;

    const fakeService = {
        exec: async () => {
            serviceCalled = true;
            return {};
        }
    };

    // Cria um Repository falso
    const fakeRepository = {
        index: async () => []
    };

    // Cria o Controller
    const controller = new TaskController(
        fakeRepository,
        fakeService
    );

    // Guarda o status da resposta
    let statusCode = 0;

    // Simula o Response
    const response = {
        send_badRequest: () => {
            statusCode = 400;
            return response;
        },

        send_internalServerError: () => {
            statusCode = 500;
            return response;
        }
    };

    // Simula uma requisição sem título
    const request = {
        body: {
            description: "Tarefa sem título",
            status: "pending",
            responsible: "507f1f77bcf86cd799439011",
            contributors: ["507f1f77bcf86cd799439011"]
        }
    };

    // Executa o Controller
    await controller.create(
        request as unknown as Parameters<TaskController["create"]>[0],
        response as unknown as Parameters<TaskController["create"]>[1]    
    );

    // Verifica o resultado
    assertEquals(statusCode, 400);
    assertEquals(serviceCalled, false);
});

// Teste 3 -Listagem de tarefas
Deno.test("Deve listar tarefas com sucesso", async () => {

    const fakeRepository = {
    index: async () => [
        {
            title: "Tarefa 1",
            description: "Descrição da tarefa 1",
            status: "pending",
            responsible: "507f1f77bcf86cd799439011",
            contributors: ["507f1f77bcf86cd799439011"]
        },
        {
            title: "Tarefa 2",
            description: "Descrição da tarefa 2",
            status: "pending",
            responsible: "507f1f77bcf86cd799439011",
            contributors: ["507f1f77bcf86cd799439011"]
        }
    ]
};

    let statusCode = 0;
    let responseData: unknown;

    const fakeService = {
        exec: async () => ({}) 
    };

    const taskController = new TaskController(
        fakeRepository,
        fakeService
    );

    const response = {
        send_ok: (_message: string, data: unknown) => {
            statusCode = 200;
            responseData = data;
            return response;
        }
    }

    const request = {};

   await taskController.index(
        request as unknown as Parameters<TaskController["index"]>[0],
        response as unknown as Parameters<TaskController["index"]>[1]    
    );

   assertEquals(statusCode, 200);
   assertEquals(
    (responseData as Array<Record<string, unknown>>).length,
    2
   );
});

// Teste 4 -Falha ao listar tarefas
Deno.test("Deve retornar erro ao falhar na listagem de tarefas", async () =>{

    const fakeRepository = {
        index: async () => {
            throw new Error("Erro simulado");
        }
    }

    const fakeService = {
        exec: async () => ({})
    };

    const taskController = new TaskController(
        fakeRepository,
        fakeService
    );

    let statusCode = 0;

    const response = {
        send_internalServerError(){
            statusCode = 500;
        }
    }

    const request = {};

    await taskController.index(
        request as unknown as Parameters<TaskController["index"]>[0],
        response as unknown as Parameters<TaskController["index"]>[1]    
    );

    assertEquals(statusCode, 500);
});