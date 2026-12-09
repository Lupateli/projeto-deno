import { assertEquals } from "@std/assert";
import { validateCreateUser } from "./AuthRules.ts";

// Teste 1 -Criação de usuário com sucesso
Deno.test("Cadastro válido deve ser aceito.", () => {
    const user = {
        name: "Esther",
        email: "est@email.com",
        password: "s3nh4b04"
    };

    assertEquals(validateCreateUser(user), true);
});


// Teste 2 -Tentativa de criação sem nome
Deno.test("Deve rejeitar usuarios sem nome", () => {

    const user = {
        name: "",
        email: "est@email.com",
        password: "s3nh4b04"
    };

    assertEquals(validateCreateUser(user), false);

});

// Teste 3 -E-mail inválido
Deno.test("Deve rejeitar E-mail inválido", () => {
 
    const user = {
        name: "Esther",
        email: "estemail.com",
        password: "s3nh4b04"
    };

    assertEquals(validateCreateUser(user), false);
});

// Teste 4 -Senha com menos de 8 caracteres
Deno.test("Deve rejeitar senha com menos de 8 caracteres", () =>{

    const user = {
        name: "Esther",
        email: "est@email.com",
        password: "senha"
    };

    assertEquals(validateCreateUser(user), false);
});
