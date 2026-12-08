export function validateCreateTask(body: unknown){
    const errors: string[] = [];

    if(typeof body !== "object" || body === null){
        return ["Dados inválidos."];
    }

    const data = body as Record<string, unknown>;

    if (typeof data.title !== "string" || !data.title.trim()) {
        errors.push("O título é obrigatório");
    }

    return errors.length > 0 ? errors : null;
}