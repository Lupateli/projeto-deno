export interface ICreateTask {
    title: string;
    description?: string | null;
}

export function validateCreateTask(body: unknown): body is ICreateTask {
    const errors: string[] = [];

    if(typeof body !== "object" || body === null){
        return false;
    }

    if (!("title" in body) || typeof body.title !== "string" || !body.title.trim()) {
        errors.push("O título é obrigatório");
    }

    return errors.length === 0;
}

export function getCreateTaskErrors(body: unknown): string[]{
    const errors: string[] = [];

    if (typeof body !== "object" || body === null){
        return ["Dados inválidos"]
    }

    if (!("title" in body) || typeof body.title !== "string" || !body.title.trim()){
        errors.push("O título é obrigatório.")
    }

    return errors;
}