import { validateCreateTask } from "../features/api/Tasks/TaskRules.ts";

Deno.test("Deve rejeitar tarefa sem título", ()=> {
    const errors = validateCreateTask({
        description: "Descrição da tarefa",
        completed: false
    });
    
    if(errors) {
        throw new Error("Deveria rejeitar a tarefa sem titulo.");
    }
});

Deno.test("Deve aceitar tarefa com título válido", () => {
    
    const errors = validateCreateTask({
        title: "Estudar Deno",
        description: "Aprender testes",
        completed: false
    });

    if (!errors) {
        throw new Error("Não deveria rejeitar uma tarefa válida");
    }
});