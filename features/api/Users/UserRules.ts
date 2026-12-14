const allowedUpdateFields = ["name", "email", "password"];

interface IUserUpdateData {
  name?: string;
  email?: string;
  password?: string;
}

export function validateUpdateUser(data: unknown): boolean {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }

  const userData = data as Record<string, unknown>;
  const receivedFields = Object.keys(userData);

  // Não permite objeto vazio ou campos desconhecidos.
  if (
    receivedFields.length === 0 ||
    receivedFields.some((field) => !allowedUpdateFields.includes(field))
  ) {
    return false;
  }

  // Valida nome.
  if ("name" in userData) {
    if (
      typeof userData.name !== "string" ||
      userData.name.trim() === ""
    ) {
      return false;
    }
  }

  // Valida e-mail.
  if ("email" in userData) {
    if (
      typeof userData.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)
    ) {
      return false;
    }
  }

  // Valida senha.
  if ("password" in userData) {
    if (
      typeof userData.password !== "string" ||
      userData.password.length < 8
    ) {
      return false;
    }
  }

  return true;
}

export function getUpdateUserErrors(data: unknown): string[] {
  const errors: string[] = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["Dados inválidos para atualização."];
  }

  const userData = data as Record<string, unknown>;
  const receivedFields = Object.keys(userData);

  if (receivedFields.length === 0) {
    errors.push("Informe pelo menos um campo para atualização.");
  }

  const invalidFields = receivedFields.filter(
    (field) => !allowedUpdateFields.includes(field),
  );

  if (invalidFields.length > 0) {
    errors.push(
      `Campos não permitidos: ${invalidFields.join(", ")}.`,
    );
  }

  if ("name" in userData) {
    if (
      typeof userData.name !== "string" ||
      userData.name.trim() === ""
    ) {
      errors.push("O nome deve ser um texto válido e não pode estar vazio.");
    }
  }

  if ("email" in userData) {
    if (
      typeof userData.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)
    ) {
      errors.push("Informe um e-mail válido.");
    }
  }

  if ("password" in userData) {
    if (
      typeof userData.password !== "string" ||
      userData.password.length < 8
    ) {
      errors.push("A senha deve possuir pelo menos 8 caracteres.");
    }
  }

  return errors;
}
 