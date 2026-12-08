# Projeto Deno — API de Gerenciamento de Tarefas

API REST desenvolvida com **Deno, TypeScript, Express e MongoDB**, com o objetivo de gerenciar tarefas e aplicar boas práticas de organização, separação de responsabilidades e testes automatizados.

## Tecnologias utilizadas

- **Deno:** runtime para execução do TypeScript.
- **TypeScript:** tipagem estática.
- **Express:** roteamento e gerenciamento das requisições HTTP.
- **MongoDB:** banco de dados NoSQL.
- **Mongoose:** modelagem e comunicação com o MongoDB.
- **Deno.test:** testes automatizados.

## Estrutura principal do projeto

```text
Projeto Deno/
│
├── config/
│   └── database.ts
│
├── features/
│   └── api/
│       └── Tasks/
│           ├── services/
│           │   └── TaskCreateService.ts
│           │
│           ├── TaskController.ts
│           ├── TaskRouter.ts
│           └── TaskRules.ts
│
├── models/
│   └── MyDatabaseDB/
│       └── Task/
│           ├── ITask.ts
│           ├── Task.ts
│           └── TaskRepository.ts
│
├── tests/
│   ├── TaskController.test.ts
│   └── TaskRules.test.ts
│
├── .env.example
├── deno.json
├── deno.lock
└── main.ts
```

Esta é uma estrutura dos principais arquivos envolvidos no fluxo atual da API; não lista todos os arquivos do repositório.

## Funcionalidades implementadas

### Gerenciamento de tarefas

Até o momento, foram implementadas as seguintes operações:

| Método HTTP | Rota | Descrição |
|---|---|---|
| GET | `/api/tasks` | Lista todas as tarefas |
| POST | `/api/tasks` | Cria uma nova tarefa |

O Repository também possui métodos preparados para:

- Buscar uma tarefa pelo ID.
- Atualizar uma tarefa.
- Excluir uma tarefa.

Essas operações ainda precisam ser integradas aos respectivos endpoints.

### Estrutura de uma tarefa

Cada tarefa possui os seguintes campos:

| Campo | Tipo | Descrição |
|---|---|---|
| `title` | String | Título obrigatório |
| `description` | String ou null | Descrição da tarefa |
| `completed` | Boolean | Indica se a tarefa foi concluída |
| `createdAt` | Date | Data de criação |
| `updatedAt` | Date | Data da última atualização |

Os campos `createdAt` e `updatedAt` são gerenciados automaticamente pelo Mongoose através de `timestamps`.

### Validação

Foi criada uma estrutura inicial de validação para a criação de tarefas.

Atualmente, o título é obrigatório, deve ser uma string e não pode conter apenas espaços em branco.

Dados inválidos são rejeitados antes de chegar ao Service.

## Organização da aplicação

O projeto utiliza separação de responsabilidades:

- **Router:** define as rotas e direciona as requisições.
- **Controller:** recebe as requisições, coordena as operações e retorna as respostas HTTP.
- **Service:** encaminha a criação da tarefa ao Repository; atualmente, não contém lógica de negócio adicional.
- **Repository:** responsável pelas operações de acesso ao banco de dados.
- **Model:** define o Schema e o Model do Mongoose.
- **Interface:** define a estrutura dos dados utilizando TypeScript.
- **Rules:** concentra as regras de validação.

## Testes automatizados

Os testes são realizados utilizando o recurso nativo `Deno.test` e as funções de asserção do pacote `@std/assert`.

Até o momento, foram implementados testes para:

**Validação:**
- Rejeitar uma tarefa sem título.
- Aceitar uma tarefa com título válido.

**Controller:**
- Criar uma tarefa com sucesso.
- Rejeitar a criação de uma tarefa sem título.
- Listar tarefas com sucesso.
- Tratar erros durante a listagem.

Os testes do Controller utilizam objetos simulados (*mocks*) para testar seu comportamento sem depender diretamente do banco de dados.

Para executar os testes:

```bash
deno test
```

## Configuração do ambiente

1. Instale o [Deno](https://deno.com/).
2. Configure uma instância do MongoDB.
3. Copie o arquivo `.env.example` para `.env`.
4. Configure `MONGODB_URI` com a URI da sua instância MongoDB. Opcionalmente, defina `PORT`; o padrão é `8000`.
5. Inicie em desenvolvimento com `deno task dev` ou execute com `deno task start`.

**Importante:** o arquivo `.env` contém configurações locais e não deve ser enviado ao repositório.

## Próximas etapas

Funcionalidades planejadas para o desenvolvimento:

- [ ] Implementar atualização e exclusão de tarefas nos endpoints.
- [ ] Melhorar a tipagem dos testes e remover o uso de `any`.
- [ ] Implementar autenticação e autorização com JWT.
- [ ] Proteger as rotas utilizando Bearer Token.
- [ ] Implementar operações atômicas utilizando sessões e transações do MongoDB.
- [ ] Ampliar a cobertura de testes dos Controllers e endpoints.
- [ ] Aplicar os padrões e pacotes definidos pela AGX.

---

**Projeto em desenvolvimento.**

Repositório: https://github.com/Lupateli/projeto-deno