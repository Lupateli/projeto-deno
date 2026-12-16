import * as isness from "@zarco/isness";
import requestCheckModule from "request-check";

const requestCheck = requestCheckModule.default;

const allowedUpdateFields = ["name", "email", "password"];

export interface IUserUpdateData {
  name?: string;
  email?: string;
  password?: string;
}

interface IRequestCheckError {
  field: string;
  message: string;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !isness.array(value)
  );
}

export function getUpdateUserErrors(data: unknown): string[] {
  if (!isObject(data)) {
    return ["Dados inválidos para atualização."];
  }

  const errors: string[] = [];
  const fields = Object.keys(data);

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

  const checker = requestCheck();

  checker.addRule("name", {
    validator: (value: unknown) =>
      typeof value === "string" &&
      value.trim().length > 0,
    message: "O nome deve ser um texto válido e não pode estar vazio.",
  });

  checker.addRule("email", {
    validator: (value: unknown) =>
      typeof value === "string" &&
      isness.email(value),
    message: "Informe um e-mail válido.",
  });

  checker.addRule("password", {
    validator: (value: unknown) =>
      typeof value === "string" &&
      value.length >= 8,
    message: "A senha deve possuir pelo menos 8 caracteres.",
  });

  const submittedData: Record<string, unknown> = {};

  for (const field of allowedUpdateFields) {
    if (Object.hasOwn(data, field)) {
      submittedData[field] = data[field];
    }
  }

  const validationErrors = checker.check(submittedData) as
    | IRequestCheckError[]
    | undefined;

  if (validationErrors) {
    errors.push(
      ...validationErrors.map((error) => error.message),
    );
  }

  return errors;
}

export function validateUpdateUser(
  data: unknown,
): data is IUserUpdateData {
  return getUpdateUserErrors(data).length === 0;
}
