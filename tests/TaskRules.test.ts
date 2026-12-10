import { validateCreateTask } from "../features/api/Tasks/TaskRules.ts";

Deno.test("Deve rejeitar tarefa sem título", ()=> {
    const isValid = validateCreateTask({
        description: "Aprender testes",
        status: "pending",
        responsible: "507f1f77bcf86cd799439011",
        contributors: ["507f1f77bcf86cd799439011"]
    });
    
    if(isValid) {
        throw new Error("Deveria rejeitar a tarefa sem titulo.");
    }
});

Deno.test("Deve aceitar tarefa com título válido", () => {
    
    const isValid = validateCreateTask({
        title: "Estudar Deno",
        description: "Aprender testes",
        status: "pending",
        responsible: "507f1f77bcf86cd799439011",
        contributors: ["507f1f77bcf86cd799439011"]
    });

    if (!isValid) {
        throw new Error("Não deveria rejeitar uma tarefa válida");
    }
});