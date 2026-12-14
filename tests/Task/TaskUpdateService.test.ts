import { assertEquals } from "@std/assert";
import { Types } from "npm:mongoose";
import { TaskUpdateService } from "../../features/api/Tasks/services/TaskUpdateService.ts";

const userId = "507f1f77bcf86cd799439011";
const taskId = "507f1f77bcf86cd799439012";

// proprietário pode mudar titulo
Deno.test("O Owner deve conseguir atualizar o titulo", async () =>{

    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId(userId),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439013"),
        contributors: []
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            title: "Novo título"
        }
    );

    assertEquals(result.status, "success");
    assertEquals(repositoryUpdateCalled, true);

})

// proprietário pode mudar descrição
Deno.test("O Owner deve conseguir atualizar a descrição", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId(userId),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: []
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            description: "Nova descrição"
        }
    );

    assertEquals(result.status, "success");
    assertEquals(repositoryUpdateCalled, true);
})

// proprietário pode mudar status
Deno.test("O Owner deve conseguir atualizar o status", async () =>{

    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId(userId),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439013"),
        contributors: []
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            status: "completed"
        }
    );

    assertEquals(result.status, "success");
    assertEquals(repositoryUpdateCalled, true);

})

// proprietário pode mudar o responsável
Deno.test("O Owner deve conseguir atualizar o responsável", async () =>{

    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId(userId),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439013"),
        contributors: []
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            responsible: new Types.ObjectId("507f1f77bcf86cd799439014")
        }
    );

    assertEquals(result.status, "success");
    assertEquals(repositoryUpdateCalled, true);

})

// proprietário pode mudar o contributor
Deno.test("O Owner deve conseguir atualizar o contributor", async () =>{

    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId(userId),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439013"),
        contributors: []
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            contributors: [new Types.ObjectId("507f1f77bcf86cd799439014")]
        }
    );

    assertEquals(result.status, "success");
    assertEquals(repositoryUpdateCalled, true);

})

// responsavél pode mudar titulo
Deno.test("O Responsavel deve conseguir atualizar o titulo", async () =>{

    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId(userId),
        contributors: []
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            title: "Novo título"
        }
    );

    assertEquals(result.status, "success");
    assertEquals(repositoryUpdateCalled, true);

})

// responsavél pode mudar a descrição
Deno.test("O Responsavel deve conseguir atualizar a descrição", async () =>{

    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId(userId),
        contributors: []
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            description: "Nova descrição"
        }
    );

    assertEquals(result.status, "success");
    assertEquals(repositoryUpdateCalled, true);

})

// responsavél pode mudar status
Deno.test("O Responsavel deve conseguir atualizar o status", async () =>{

    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId(userId),
        contributors: []
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            status: "completed"
        }
    );

    assertEquals(result.status, "success");
    assertEquals(repositoryUpdateCalled, true);

})

// responsavél pode mudar contributors
Deno.test("O Responsável deve conseguir atualizar os contributors", async () =>{

    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId(userId),
        contributors: []
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            contributors: [
                new Types.ObjectId("507f1f77bcf86cd799439013")
            ]
        }
    );

    assertEquals(result.status, "success");
    assertEquals(repositoryUpdateCalled, true);

})

// responsavél não pode mudar o responsável
Deno.test("O Responsavel não deve conseguir atualizar o responsável", async () =>{

    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId(userId),
        contributors: []
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            responsible: new Types.ObjectId("507f1f77bcf86cd799439013")
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);

})

// contributor pode mudar descrição
Deno.test("O Contributor deve conseguir atualizar a descrição", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: [new Types.ObjectId(userId)]
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            description: "Nova descrição"
        }
    );

    assertEquals(result.status, "success");
    assertEquals(repositoryUpdateCalled, true);
})

// contributor não pode mudar título
Deno.test("O Contributor não deve conseguir atualizar o título", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: [new Types.ObjectId(userId)]
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            title: "Nova titulo"
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);
})

// contributor não pode mudar status
Deno.test("O Contributor não deve conseguir atualizar o status", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: [new Types.ObjectId(userId)]
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            status: "completed"
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);
})

// contributor não pode mudar o responsável
Deno.test("O Contributor não deve conseguir atualizar o responsável", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: [new Types.ObjectId(userId)]
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            responsible: new Types.ObjectId("507f1f77bcf86cd799439013")
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);
})

// contributor não pode mudar contributors
Deno.test("O Contributor não deve conseguir atualizar os contributors", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: [new Types.ObjectId(userId)]
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            contributors: [
                new Types.ObjectId("507f1f77bcf86cd799439013")
            ]
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);
})

// outro usuário não pode mudar título
Deno.test("Outro usuário não deve conseguir atualizar o título", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: [new Types.ObjectId("507f1f77bcf86cd799439015")]
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            title: "Novo título"
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);
})

// outro usuário não pode mudar descrição
Deno.test("Outro usuário não deve conseguir atualizar a descrição", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: [new Types.ObjectId("507f1f77bcf86cd799439015")]
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            description: "Nova descrição"
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);
})

// outro usuário não pode mudar status
Deno.test("Outro usuário não deve conseguir atualizar o status", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: [new Types.ObjectId("507f1f77bcf86cd799439015")]
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            status: "completed"
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);
})

// outro usuário não pode mudar o responsável
Deno.test("Outro usuário não deve conseguir atualizar o responsável", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: [new Types.ObjectId("507f1f77bcf86cd799439015")]
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            responsible: new Types.ObjectId("507f1f77bcf86cd799439013")
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);
})

// outro usuário não pode mudar contributors
Deno.test("Outro usuário não deve conseguir atualizar os contributors", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: [new Types.ObjectId("507f1f77bcf86cd799439015")]
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            contributors: [
                new Types.ObjectId("507f1f77bcf86cd799439013")
            ]
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);
})

// usuário não autorizado não pode atualizar campos mistos
Deno.test("Usuário não autorizado não deve conseguir atualizar campos mistos", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: [new Types.ObjectId("507f1f77bcf86cd799439015")]
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            title: "Novo título",
            description: "Nova descrição",
            status: "completed"
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);
})

// repositório não deve ser chamado quando a autorização falha
Deno.test("O repositório não deve ser chamado quando a autorização falha", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: [new Types.ObjectId("507f1f77bcf86cd799439015")]
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            title: "Novo título"
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);
})

// repositório retorna null na atualização
Deno.test("Deve retornar not_found quando o repositório retorna null na atualização", async () =>{
    
    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId(userId),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439013"),
        contributors: []
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return null;
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            title: "Novo título"
        }
    );

    assertEquals(result.status, "not_found");
    assertEquals(repositoryUpdateCalled, true);
})

// responsavél não pode mudar titulo se tentar mudar o responsavel
Deno.test("O Responsável não deve conseguir atualizar titulo se mudar o responsavel", async () =>{

    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId(userId),
        contributors: []
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            title: "Novo Titulo",
            responsible: new Types.ObjectId("507f1f77bcf86cd799439013")
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);

})

// contributor não pode mudar titulo se tentar mudar o responsavel
Deno.test("O Contributor não deve conseguir atualizar descrição se mudar o title", async () =>{

    const fakeTask = {
        title: "Título antigo",
        description: "Descrição da tarefa",
        status: "pending" as const,
        owner: new Types.ObjectId("507f1f77bcf86cd799439013"),
        responsible: new Types.ObjectId("507f1f77bcf86cd799439014"),
        contributors: [new Types.ObjectId(userId)]
    };
    
    let repositoryUpdateCalled = false;

    const fakeRepository = {
        show: async () => fakeTask,

        update: async (id: string, data: Record<string, unknown>) => {
            repositoryUpdateCalled = true;

            return {
                ...fakeTask,
                ...data
            };
        }
    };

    const service = new TaskUpdateService(fakeRepository);

    const result = await service.exec(
        taskId,
        userId,
        {
            title: "Novo Titulo",
            description: "Nova descrição"
        }
    );

    assertEquals(result.status, "forbidden");
    assertEquals(repositoryUpdateCalled, false);

})

