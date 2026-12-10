export interface IValidadeUser{
    name: string;
    email: string;
    password: string;
}

export interface ILoginUser{
    email: string;
    password: string;
}

export function getCreateUserErrors(body: unknown): string[]{
    const errors: string[] = [];

    if (typeof body !== "object" || body === null) {
        return ["Dados inválidos"];
    }

    if (
        !("name" in body) ||
        typeof body.name !== "string" ||
        !body.name.trim()
    ) {
        errors.push("O nome é obrigatório.");
    }

    if (
        !("email" in body) ||
        typeof body.email !== "string" ||
        !body.email.trim()
    ) {
        errors.push("O email é obrigatório.");
    } else if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)
    ){
        errors.push("o formato do email é inválido")
    }

    if (
        !("password" in body) || 
        typeof body.password !== "string"
    ) {
        errors.push("A senha não é válida.");
    } else if (body.password.length < 8){
        errors.push("A senha deve ter pelo menos 8 caracteres")
    }

    return errors;
}

export function getLoginErrors(body: unknown): string[]{
    const errors: string[] = [];

    if (typeof body !== "object" || body === null) {
        return ["Dados inválidos"];
    }

    if (
        !("email" in body) ||
        typeof body.email !== "string" ||
        !body.email.trim()
    ) {
        errors.push("O email é obrigatório.");
    } else if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)
    ){
        errors.push("o formato do email é inválido")
    }

    if (
        !("password" in body) || 
        typeof body.password !== "string" ||
        !body.password.trim()
    ) {
        errors.push("A senha não é válida.");
    } 
    return errors;
}

export function validateLogin(body:  unknown): body is ILoginUser{
    return getLoginErrors(body).length === 0;
}

export function validateCreateUser(body: unknown): body is IValidadeUser {
    return getCreateUserErrors(body).length === 0;
}