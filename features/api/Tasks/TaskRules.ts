import mongoose from "npm:mongoose";
import { AuthMiddleware } from "AuthMiddleware";

export interface ICreateTask {
    title: string;
    description?: string | null;
    status: "pending" | "completed";
    responsible: string;
    contributors: string[];
}

export function getCreateTaskErrors(body: unknown): string[] {
    const errors: string[] = [];

    if (typeof body !== "object" || body === null) {
        return ["Dados inválidos"];
    }

    if (
        !("title" in body) ||
        typeof body.title !== "string" ||
        !body.title.trim()
    ) {
        errors.push("O título é obrigatório.");
    }

    if (
        !("responsible" in body) ||
        typeof body.responsible !== "string" ||
        !body.responsible.trim() ||
        !mongoose.isObjectIdOrHexString(body.responsible)
    ) {
        errors.push("Não há um responsável válido.");
    }

    if (
        !("status" in body) ||
        (body.status !== "pending" && body.status !== "completed")
    ) {
        errors.push("O status não é válido.");
    }

    if (
        !("contributors" in body) ||
        !Array.isArray(body.contributors) 
    ) {
        errors.push("Contribuintes devem ser enviados em uma lista.");
    } else if (
        !body.contributors.every(
            (contributor: unknown) =>
                typeof contributor === "string" &&
                contributor.trim() !== "" &&
                mongoose.isObjectIdOrHexString(contributor)
        )
    ) {
        errors.push("Todos os contribuintes devem possuir IDs válidos.");
    }

    return errors;
}

export function validateCreateTask(body: unknown): body is ICreateTask {
    return getCreateTaskErrors(body).length === 0;
}
