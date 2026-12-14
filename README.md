# Projeto Deno — API de Gerenciamento de Tarefas

API REST para gerenciamento de tarefas, desenvolvida com Deno, TypeScript,
Express 5 e MongoDB. O projeto também possui cadastro e autenticação de usuários
utilizando JWT.

## Tecnologias

- **Deno:** runtime e gerenciamento de dependências.
- **TypeScript:** tipagem estática.
- **Express 5:** criação e gerenciamento das rotas HTTP.
- **MongoDB:** banco de dados.
- **Mongoose:** modelagem e acesso aos dados.
- **jose:** geração e validação de tokens JWT.
- **@da/bcrypt:** hash e verificação de senhas.
- **Deno.test e @std/assert:** testes automatizados.

## Estrutura do projeto

```text
config/                         Configuração da conexão com o MongoDB

features/
  api/
    Tasks/                      Funcionalidades relacionadas às tarefas
  auth/
    Auth/                       Cadastro e autenticação de usuários
    middleware/                 Middleware de autenticação Bearer

models/
  MyDatabaseDB/                 Models e repositories de usuários e tarefas

tests/
  Tasks/                        Testes das funcionalidades de tarefas
  auth/                         Testes de autenticação

deno.json                       Configurações, tarefas e imports do Deno
deno.lock                       Versões resolvidas das dependências
main.ts                         Inicialização do servidor e registro das rotas
```

## Configuração e execução

### Pré-requisitos

- [Deno](https://deno.com/)
- MongoDB disponível para conexão.

### Variáveis de ambiente

1. Copie o arquivo `.env.example` para `.env`.
2. Configure as variáveis:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/projeto-deno
PORT=8000
JWT_SECRET=<segredo-aleatorio-forte>
```

- `MONGODB_URI`: endereço de conexão com o MongoDB. Obrigatória.
- `PORT`: porta utilizada pelo servidor. Opcional, padrão `8000`.
- `JWT_SECRET`: segredo utilizado para gerar e validar tokens JWT.

Utilize um segredo forte para o JWT e nunca envie o arquivo `.env` ao
repositório.

**Importante:** a criação de tarefas utiliza transações do MongoDB. Para essa
operação, o MongoDB precisa estar configurado como replica set ou cluster
fragmentado. Uma instância standalone não é suficiente.

### Executar em desenvolvimento

```bash
deno task dev
```

### Executar sem modo watch

```bash
deno task start
```

### Verificar o projeto

```bash
deno check
```

### Executar os testes

```bash
deno test
```

## Autenticação

O projeto utiliza JWT (JSON Web Token) para autenticação dos usuários.

As rotas de cadastro e login são públicas:

| Método | Rota             | Descrição                            |
| ------ | ---------------- | ------------------------------------ |
| POST   | `/auth/register` | Cadastra um usuário                  |
| POST   | `/auth/login`    | Autentica o usuário e retorna um JWT |

O cadastro recebe os campos `name`, `email` e `password`.

O login recebe `email` e `password`.

A senha deve possuir pelo menos 8 caracteres. O token emitido possui validade de
uma hora.

### Autenticação Bearer

As rotas de tarefas exigem um token JWT válido no cabeçalho HTTP
`Authorization`, utilizando o esquema Bearer:

```http
Authorization: Bearer <token>
```

O middleware de autenticação verifica o token e disponibiliza a identificação do
usuário autenticado para as rotas protegidas.

## Tarefas

As operações disponíveis são:

| Método | Rota             | Descrição                        |
| ------ | ---------------- | -------------------------------- |
| GET    | `/api/tasks`     | Lista tarefas                    |
| GET    | `/api/tasks/:id` | Busca uma tarefa pelo ID         |
| POST   | `/api/tasks`     | Cria uma tarefa                  |
| PATCH  | `/api/tasks/:id` | Atualiza parcialmente uma tarefa |

### Criação de tarefas

O cadastro recebe os seguintes campos:

| Campo          | Obrigatório | Descrição                              |
| -------------- | ----------- | -------------------------------------- |
| `title`        | Sim         | Título da tarefa                       |
| `description`  | Não         | Descrição da tarefa. Aceita `null`     |
| `status`       | Sim         | Situação: `pending` ou `completed`     |
| `responsible`  | Sim         | ID válido do responsável               |
| `contributors` | Sim         | Lista de IDs válidos dos contribuintes |

O campo `owner` é definido internamente com base no usuário autenticado, não
sendo permitido enviá-lo no corpo da requisição.

Exemplo de criação:

```json
{
  "title": "Preparar apresentação",
  "description": "Revisar os slides",
  "status": "pending",
  "responsible": "507f1f77bcf86cd799439011",
  "contributors": [
    "507f1f77bcf86cd799439012"
  ]
}
```

### Atualização de tarefas

A atualização utiliza o método `PATCH`, permitindo modificar parcialmente uma
tarefa sem precisar enviar todos os seus campos.

São permitidos os campos:

- `title`
- `description`
- `status`
- `responsible`
- `contributors`

É necessário enviar pelo menos um campo. Campos não permitidos, como `owner`,
são rejeitados.

### Datas

Cada tarefa possui os campos `createdAt` e `updatedAt`, gerenciados
automaticamente pelo Mongoose.

## Organização da aplicação

A aplicação utiliza uma arquitetura em camadas, separando as responsabilidades:

- **Router:** registra as rotas e aplica os middlewares necessários.
- **Controller:** recebe as requisições, coordena o fluxo e retorna as respostas
  HTTP.
- **Rules:** valida os dados recebidos.
- **Service:** executa a lógica das operações da aplicação.
- **Repository:** realiza o acesso ao banco de dados.
- **Model:** define os schemas e models utilizados pelo Mongoose.

Essa organização facilita a manutenção, os testes e a evolução da aplicação.

## Testes

Os testes automatizados são desenvolvidos utilizando `Deno.test` e
`@std/assert`.

A estrutura de testes acompanha a organização das funcionalidades:

- **Tasks:** testes das regras de validação e dos controllers.
- **Auth:** testes das funcionalidades de autenticação.

Alguns testes utilizam dependências simuladas (_mocks_), permitindo verificar o
comportamento das camadas sem depender de uma conexão real com o banco de dados.

Para executar todos os testes:

```bash
deno test
```

## Limitações conhecidas

- Ainda não existe endpoint para exclusão de tarefas.
- A autenticação verifica se o usuário possui um token válido, mas ainda não
  implementa autorização por tarefa.
- A listagem ainda não filtra as tarefas pelo usuário autenticado.
- Não há garantia de que um usuário só consiga consultar ou atualizar tarefas
  das quais participa.

**Importante:** autenticação e autorização são mecanismos diferentes. A
autenticação identifica quem está acessando a API; a autorização determina quais
recursos esse usuário pode acessar ou modificar.

---

**Projeto em desenvolvimento.**

Repositório: https://github.com/Lupateli/projeto-deno
