import { assertEquals } from "@std/assert";
import { validateCreateUser, validateLogin } from "../../features/auth/Auth/AuthRules.ts";

// TESTES DE CADASTRO
Deno.test("Cadastro válido deve ser aceito.", () => {
    const user = {
        name: "Esther",
        email: "est@email.com",
        password: "s3nh4b04"
    };

    assertEquals(validateCreateUser(user), true);
});


Deno.test("Deve rejeitar usuarios sem nome", () => {

    const user = {
        name: "",
        email: "est@email.com",
        password: "s3nh4b04"
    };

    assertEquals(validateCreateUser(user), false);

});

Deno.test("Deve rejeitar E-mail inválido", () => {
 
    const user = {
        name: "Esther",
        email: "estemail.com",
        password: "s3nh4b04"
    };

    assertEquals(validateCreateUser(user), false);
});

Deno.test("Deve rejeitar senha com menos de 8 caracteres", () =>{

    const user = {
        name: "Esther",
        email: "est@email.com",
        password: "senha"
    };

    assertEquals(validateCreateUser(user), false);
});


// TESTES DE LOGIN

Deno.test("Deve aceitar email e senha válidos", () =>{
    
    const user = {
        email: "est@email.com",
        password: "senha123"
    };

    assertEquals(validateLogin(user), true);
})

Deno.test("Deve rejeitar email inválido", () =>{
    
    const user = {
        email: "estemail.com",
        password: "senha123"
    };

    assertEquals(validateLogin(user), false);
})

Deno.test("Deve rejeitar senha inválida", () =>{
    
    const user = {
        email: "est@email.com",
        password: ""
    };

    assertEquals(validateLogin(user), false);
})