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
- **Morgan:** registro das requisições HTTP.
- **CORS:** controle de origens e cabeçalhos.
- **responser, request-check, @zarco/isness e throwlhos:** respostas, validação e erros.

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
  Task/                         Testes das funcionalidades de tarefas
  Users/                        Testes das funcionalidades de usuários
  Auth/                         Testes de autenticação
  Http/                         Testes reais HTTP em loopback

docs/
  openapi.yaml                  Especificação OpenAPI 3.1
  postman_collection.json       Coleção Postman
  postman_environment.json      Ambiente Postman de exemplo
  REQUISITOS_STATUS.md          Estado dos requisitos

deno.json                       Configurações, tarefas e imports do Deno
deno.lock                       Versões resolvidas das dependências
app.ts                          Criação da aplicação Express sem inicialização automática
main.ts                         Inicialização do servidor e registro das rotas
```

## Configuração e execução

### Pré-requisitos

- Deno 2 ou superior.
- MongoDB disponível para conexão.
- Para MongoDB com transações: MongoDB replica set ou cluster.

Instale o Deno seguindo a documentação oficial em https://docs.deno.com/runtime/getting_started/installation/.

Não é necessário instalar dependências separadamente: o Deno resolve os imports definidos em `deno.json`.

### Configuração do MongoDB

Configure `MONGODB_URI` com uma instância própria e não utilize credenciais de produção para testes.

Exemplo local:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/projeto-deno
```

Exemplo Atlas substituindo somente valores fictícios:

```env
MONGODB_URI=mongodb+srv://USUARIO:SENHA@CLUSTER.mongodb.net/projeto-deno
```

A criação de tarefas utiliza transações. Em MongoDB standalone, a transação não é suportada da mesma forma que em replica set ou cluster.

### Variáveis de ambiente

1. Copie o arquivo `.env.example` para `.env`.
2. Configure as variáveis:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/projeto-deno
PORT=8000
JWT_SECRET=<segredo-aleatorio-forte>
CORS_ORIGIN=http://localhost:5173
```

- `MONGODB_URI`: endereço de conexão com o MongoDB. Obrigatória.
- `PORT`: porta utilizada pelo servidor. Opcional, padrão `8000`.
- `JWT_SECRET`: segredo utilizado para gerar e validar tokens JWT.
- `CORS_ORIGIN`: origem ou lista de origens permitidas separadas por vírgula.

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

O modo `start` exige que `.env` esteja configurado e executa a conexão real com MongoDB antes de iniciar o servidor.

### Executar com permissões explícitas

```bash
deno run --allow-net --allow-env --allow-read --env-file=.env main.ts
```

A permissão `--allow-read` é necessária para a rota `/openapi.yaml` carregar `docs/openapi.yaml`.

### CORS

Configure `CORS_ORIGIN` com uma origem ou uma lista separada por vírgula:

```env
CORS_ORIGIN=http://localhost:5173,https://exemplo-front.example
```

O projeto permite `Authorization`, `Content-Type`, `GET`, `POST`, `PATCH`, `DELETE` e `OPTIONS`.
O valor `*` deve ser usado somente em ambientes que realmente exigem todas as origens.

### Verificar o projeto

```bash
deno check main.ts
deno lint
git diff --check
```

### Executar os testes

```bash
deno test --allow-env --allow-net=127.0.0.1 --allow-read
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
| DELETE | `/api/tasks/:id` | Exclui uma tarefa, somente pelo proprietário |

As rotas de tarefas são protegidas por Bearer Token.

## Usuários

| Método | Rota | Descrição |
| ------ | ---- | --------- |
| GET | `/api/users` | Lista usuários |
| GET | `/api/users/:id` | Consulta um usuário |
| PATCH | `/api/users/:id` | Atualiza o próprio usuário |
| DELETE | `/api/users/:id` | Exclui o próprio usuário |

Todas as rotas de usuários exigem Bearer Token.
Na implementação atual, a consulta individual não restringe o solicitante ao próprio usuário.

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
deno test --allow-env --allow-net=127.0.0.1
```

Os testes HTTP utilizam loopback e porta aleatória. Eles não conectam ao MongoDB configurado em `.env`.

Comandos adicionais:

```bash
deno check main.ts
deno lint
git diff --check
```

## Documentação Swagger/OpenAPI

Com o servidor em execução:

- Swagger UI: `http://localhost:8000/api-docs`
- Especificação OpenAPI: `http://localhost:8000/openapi.yaml`

A interface Swagger UI é carregada pelo CDN oficial do Swagger. Para uso totalmente offline, a especificação continua disponível em `docs/openapi.yaml`.

## Postman

1. Importe `docs/postman_collection.json`.
2. Importe `docs/postman_environment.json`.
3. Selecione o ambiente `Projeto Deno - Local`.
4. Execute `POST /auth/login`.
5. O script da requisição salva `data.token` na variável de coleção `token`.
6. Execute as requisições protegidas usando a autenticação Bearer configurada pela variável `token`.

Defina `baseUrl`, `userId` e `taskId` antes das requisições correspondentes. Não coloque senhas ou tokens reais no repositório.

## Respostas e erros

Os controllers usam métodos do `responser` para respostas de sucesso e validação.
O middleware central de erros converte erros inesperados em HTTP 500 com mensagem genérica:

```json
{
  "code": 500,
  "status": "INTERNAL_SERVER_ERROR",
  "message": "Erro interno do servidor.",
  "success": false
}
```

Respostas de validação podem incluir `errors` como lista de mensagens.
Detalhes internos, exceções e stacks não são enviados ao cliente pelo handler central.

## Limitações conhecidas

- Os testes unitários de transação não substituem integração real com MongoDB em replica set.
- A documentação publicada oficialmente ainda depende de publicação externa pelo responsável pelo projeto.

**Importante:** autenticação e autorização são mecanismos diferentes. A
autenticação identifica quem está acessando a API; a autorização determina quais
recursos esse usuário pode acessar ou modificar.

---

**Projeto em desenvolvimento.**

Repositório: https://github.com/Lupateli/projeto-deno
