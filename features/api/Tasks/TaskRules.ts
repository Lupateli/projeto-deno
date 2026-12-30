import * as isness from "@zarco/isness";
import requestCheckModule from "request-check";

const requestCheck = requestCheckModule.default;

export interface ICreateTask {
  title: string;
  description?: string | null;
  status: "pending" | "completed";
  priority: "low" | "medium" | "high";
  responsible: string;
  contributors: string[];
}

export interface IUpdateTask {
  title?: string;
  description?: string | null;
  status?: "pending" | "completed";
  priority: "low" | "medium" | "high";
  responsible?: string;
  contributors?: string[];
}

interface IRequestCheckError {
  field: string;
  message: string;
}

const allowedCreateFields = [
  "title",
  "description",
  "status",
  "priority",
  "responsible",
  "contributors",
];

const allowedUpdateFields = [
  "title",
  "description",
  "status",
  "priority",
  "responsible",
  "contributors",
];

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !isness.array(value)
  );
}

function validateTaskFields(
  data: Record<string, unknown>,
  titleMessage: string,
): string[] {
  const checker = requestCheck();

  checker.addRule("title", {
    validator: (value: unknown) =>
      typeof value === "string" &&
      value.trim().length > 0,
    message: titleMessage,
  });

  checker.addRule("description", {
    validator: (value: unknown) =>
      value === null || typeof value === "string",
    message: "A descrição deve ser um texto válido.",
  });

  checker.addRule("status", {
    validator: (value: unknown) =>
      value === "pending" || value === "completed",
    message: "Informe um status válido para a tarefa.",
  });

  checker.addRule("priority", {
    validator: (value: unknown) =>
      value === "low" || value === "medium" || value === "high",
    message: "Informe uma prioridade válida para a tarefa.",
  });

  checker.addRule("responsible", {
    validator: (value: unknown) =>
      typeof value === "string" &&
      isness.objectId(value),
    message: "Informe um responsável válido.",
  });

  checker.addRule("contributors", {
    validator: (value: unknown) =>
      Array.isArray(value) &&
      value.every(
        (contributor: unknown) =>
          typeof contributor === "string" &&
          contributor.trim().length > 0 &&
          isness.objectId(contributor),
      ),
    message: "Informe uma lista válida de colaboradores.",
  });

  const submittedData: Record<string, unknown> = {};

  for (const field of allowedCreateFields) {
    if (Object.hasOwn(data, field)) {
      submittedData[field] = data[field];
    }
  }

  const validationErrors = checker.check(submittedData) as
    | IRequestCheckError[]
    | undefined;

  return validationErrors?.map((error) => error.message) ?? [];
}

export function getCreateTaskErrors(body: unknown): string[] {
  if (!isObject(body)) {
    return ["Dados inválidos para criação da tarefa."];
  }

  const errors: string[] = [];
  const fields = Object.keys(body);

  const invalidFields = fields.filter(
    (field) => !allowedCreateFields.includes(field),
  );

  if (invalidFields.length > 0) {
    errors.push(
      `Campos não permitidos: ${invalidFields.join(", ")}.`,
    );
  }

  const requiredFields = [
    "title",
    "status",
    "responsible",
    "contributors",
  ];

  for (const field of requiredFields) {
    if (!Object.hasOwn(body, field)) {
      switch (field) {
        case "title":
          errors.push("O título da tarefa é obrigatório.");
          break;
        case "status":
          errors.push("Informe um status válido para a tarefa.");
          break;
        case "responsible":
          errors.push("Informe um responsável válido.");
          break;
        case "contributors":
          errors.push("Informe uma lista válida de colaboradores.");
          break;
      }
    }
  }

  errors.push(
    ...validateTaskFields(
      body,
      "O título da tarefa é obrigatório.",
    ),
  );

  return errors;
}

export function validateCreateTask(
  body: unknown,
): body is ICreateTask {
  return getCreateTaskErrors(body).length === 0;
}

export function getUpdateTaskErrors(body: unknown): string[] {
  if (!isObject(body)) {
    return ["Dados inválidos para atualização."];
  }

  const errors: string[] = [];
  const fields = Object.keys(body);

  if (fields.length === 0) {
    return ["Informe pelo menos um campo para atualização."];
  }

  const invalidFields = fields.filter(
    (field) => !allowedUpdateFields.includes(field),
  );

  if (invalidFields.length > 0) {
    errors.push(
      `Campos não permitidos: ${invalidFields.join(", ")}.`,
    );
  }

  errors.push(
    ...validateTaskFields(
      body,
      "O título da tarefa deve ser um texto válido.",
    ),
  );

  return errors;
}

export function validateUpdateTask(
  body: unknown,
): body is IUpdateTask {
  return getUpdateTaskErrors(body).length === 0;
}
