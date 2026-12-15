import { assertEquals } from "@std/assert";

import {
  validateCreateTask,
  validateUpdateTask,
} from "../../features/api/Tasks/TaskRules.ts";

const userId = "507f1f77bcf86cd799439011";

// Rejeitar tarefa sem título
Deno.test("Deve rejeitar tarefa sem título", () => {
  const isValid = validateCreateTask({
    description: "Aprender testes",
    status: "pending",
    responsible: userId,
    contributors: [userId],
  });

  assertEquals(isValid, false);
});

// Aceitar tarefa com título válido
Deno.test("Deve aceitar tarefa com título válido", () => {
  const isValid = validateCreateTask({
    title: "Estudar Deno",
    description: "Aprender testes",
    status: "pending",
    responsible: userId,
    contributors: [userId],
  });

  assertEquals(isValid, true);
});

// Aceitar atualização somente do título
Deno.test("Deve aceitar atualização somente do título", () => {
  const isValid = validateUpdateTask({
    title: "Novo título",
  });

  assertEquals(isValid, true);
});

// Aceitar atualização somente do status
Deno.test("Deve aceitar atualização somente do status", () => {
  const isValid = validateUpdateTask({
    status: "completed",
  });

  assertEquals(isValid, true);
});

// Rejeitar atualização sem campos
Deno.test("Deve rejeitar atualização sem campos", () => {
  const isValid = validateUpdateTask({});

  assertEquals(isValid, false);
});

// Rejeitar campos não permitidos
Deno.test("Deve rejeitar campos não permitidos na atualização", () => {
  const isValid = validateUpdateTask({
    owner: userId,
  });

  assertEquals(isValid, false);
});
