import { assertEquals } from "@std/assert";
import { Types } from "npm:mongoose";
import { TaskUpdateService } from "../../features/api/Tasks/services/TaskUpdateService.ts";

const userId = "507f1f77bcf86cd799439011";
const taskId = "507f1f77bcf86cd799439012";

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