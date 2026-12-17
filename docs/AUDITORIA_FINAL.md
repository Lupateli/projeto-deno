# Auditoria Final

## Escopo

Esta auditoria considera o código atual, os testes, a documentação local e
`REQUISITOS.txt`. Nenhum banco de produção foi consultado e nenhuma credencial
real foi utilizada.

## Resumo executivo

O projeto possui:

- CRUD de usuários e tarefas implementado no código.
- JWT e middleware Bearer implementados.
- testes unitários amplos.
- testes HTTP isolados em loopback.
- transação de criação de tarefa associada ao usuário.
- Swagger/OpenAPI local e coleção Postman local.
- CORS configurável por `CORS_ORIGIN`.

Não foram comprovadas:

- integração real com MongoDB;
- commit/rollback real da transação;
- publicação pública da documentação;
- execução HTTP com o encadeamento completo router-controller-service-repository;
- integração completa do `throwlhos` no lançamento de erros de negócio.

## 1. Requisitos funcionais

| Requisito | Situação | Evidência | Pendência |
|---|---|---|---|
| Conexão MongoDB | Parcialmente atendido | [database.ts](../config/database.ts), [main.ts](../main.ts) | Validar conexão real e replica set com infraestrutura própria |
| Configuração por `.env` | Atendido e comprovado | [.env.example](../.env.example), [.gitignore](../.gitignore) | Nenhuma |
| CRUD de tarefas | Atendido e comprovado no código | [TaskRouter.ts](../features/api/Tasks/TaskRouter.ts), [TaskController.ts](../features/api/Tasks/TaskController.ts) | Integração HTTP real com repositório MongoDB |
| CRUD de usuários | Atendido e comprovado no código | [UserRouter.ts](../features/api/Users/UserRouter.ts), [UserController.ts](../features/api/Users/UserController.ts), [UserRepository.ts](../models/MyDatabaseDB/User/UserRepository.ts) | Integração HTTP real com MongoDB |
| Validação positiva e negativa | Atendido e comprovado | [TaskRules.ts](../features/api/Tasks/TaskRules.ts), [UserRules.ts](../features/api/Users/UserRules.ts), [AuthRules.ts](../features/auth/Auth/AuthRules.ts) | Responsáveis e colaboradores existentes não são validados contra o banco |
| JWT | Atendido e comprovado | [TokenService.ts](../features/auth/Auth/services/TokenService.ts) | Nenhuma para geração/verificação unitária |
| Bearer Token obrigatório | Atendido e comprovado | [AuthMiddleware.ts](../features/auth/middleware/AuthMiddleware.ts), routers `/api` | Nenhuma |
| Autorização de tarefas | Atendido e comprovado | [TaskUpdateService.ts](../features/api/Tasks/services/TaskUpdateService.ts), [TaskDeleteService.ts](../features/api/Tasks/services/TaskDeleteService.ts), [TaskRepository.ts](../models/MyDatabaseDB/Task/TaskRepository.ts) | Nenhuma |
| Autorização de usuários | Atendido e comprovado | [UserUpdateService.ts](../features/api/Users/services/UserUpdateService.ts), [UserDeleteService.ts](../features/api/Users/services/UserDeleteService.ts) | Consulta individual continua permitindo usuário autenticado consultar outros usuários, conforme implementação atual |
| Proteção de senha | Atendido e comprovado | [PasswordService.ts](../features/auth/Auth/services/PasswordService.ts), [UserRepository.ts](../models/MyDatabaseDB/User/UserRepository.ts) | Nenhuma |
| Sessão/transação MongoDB | Atendido no código e parcialmente testado por mocks | [TaskCreateService.ts](../features/api/Tasks/services/TaskCreateService.ts) | Commit/abort real não comprovado em MongoDB |

## 2. Requisitos não funcionais

| Requisito | Situação | Evidência | Pendência |
|---|---|---|---|
| Tratamento padronizado de respostas | Parcialmente atendido | [app.ts](../app.ts) usa responser e handler central | Verificar todos os serviços com throwlhos em HTTP real |
| Logs HTTP | Atendido e comprovado no código | [app.ts](../app.ts) | Nenhuma |
| CORS seguro por ambiente | Atendido e comprovado por HTTP mockado | [app.ts](../app.ts), [.env.example](../.env.example) | Testar frente a um frontend real |
| Tipagem e arquitetura | Atendido e comprovado | `deno check main.ts` aprovado | Nenhuma |
| README mínimo | Atendido | [README.md](../README.md) | Nenhuma |
| Publicação pública da documentação | Pendente | Apenas arquivos locais e rotas locais | Configurar host público |

## 3. Pacotes obrigatórios

| Pacote | Situação | Evidência | Pendência |
|---|---|---|---|
| responser | Atendido e comprovado em HTTP | Importado e registrado em [app.ts](../app.ts); métodos de resposta usados pelos controllers | Nenhuma funcional confirmada |
| request-check | Atendido e comprovado no código | [TaskRules.ts](../features/api/Tasks/TaskRules.ts), [UserRules.ts](../features/api/Users/UserRules.ts) | Nenhum |
| morgan | Atendido e comprovado no código | [app.ts](../app.ts) | Nenhuma |
| @zarco/isness | Atendido e comprovado no código | [TaskRules.ts](../features/api/Tasks/TaskRules.ts), [UserRules.ts](../features/api/Users/UserRules.ts) | Nenhuma |
| throwlhos | Parcialmente atendido | Importado e middleware registrado em [app.ts](../app.ts) | Serviços usam `throw`/try-catch comuns, sem uso sistemático da API do throwlhos |

## 4. Testes

| Requisito | Situação | Evidência | Pendência |
|---|---|---|---|
| Testes unitários | Atendido e comprovado | 165 testes principais, 47 steps internos | Nenhuma |
| Testes HTTP | Parcialmente atendido | [tests/Http/](../tests/Http) | Não substituem integração router-controller-service-repository real |
| Cadastro/login HTTP | Parcialmente atendido | [AuthHttp.test.ts](../tests/Http/AuthHttp.test.ts) usa `AuthController` real com repositório e token simulados | Repetir com repositório real e MongoDB isolado |
| Middleware JWT HTTP | Atendido e comprovado | [AuthHttp.test.ts](../tests/Http/AuthHttp.test.ts) usa `AuthMiddleware` real | Nenhuma |
| Autorização HTTP | Parcialmente atendido | [AuthorizationHttp.test.ts](../tests/Http/AuthorizationHttp.test.ts) usa controllers reais com services simulados | Repetir com services/repositories reais |
| CORS HTTP | Atendido e comprovado em loopback | [CorsHttp.test.ts](../tests/Http/CorsHttp.test.ts) | Testar com frontend real |
| Erros HTTP | Parcialmente atendido | [ErrorsHttp.test.ts](../tests/Http/ErrorsHttp.test.ts) usa rota simulada para 404/500 | Testar erros de controllers/repositórios reais |
| Documentação HTTP | Atendido e comprovado | [DocsHttp.test.ts](../tests/Http/DocsHttp.test.ts) | Nenhuma |
| Transação real com MongoDB | Não comprovado | Apenas mocks de sessão/`withTransaction` | Infraestrutura replica set isolada |
| Cobertura de todos os endpoints por integração HTTP | Pendente | Nenhum teste HTTP usa integralmente todos os routers reais com MongoDB | Criar integração HTTP isolada |

## 5. Segurança

| Requisito | Situação | Evidência | Pendência |
|---|---|---|---|
| Segredos por variável de ambiente | Atendido e comprovado | [TokenService.ts](../features/auth/Auth/services/TokenService.ts), [database.ts](../config/database.ts) | Nenhuma |
| `.env` protegido | Atendido e comprovado | [.gitignore](../.gitignore) | Nenhuma |
| Hash de senha | Atendido e comprovado no código | [PasswordService.ts](../features/auth/Auth/services/PasswordService.ts) | Nenhuma |
| JWT expirável | Atendido e comprovado | Expiração de uma hora em [TokenService.ts](../features/auth/Auth/services/TokenService.ts) | Nenhuma |
| Bearer obrigatório | Atendido e comprovado | [AuthMiddleware.ts](../features/auth/middleware/AuthMiddleware.ts) | Nenhuma |
| Proteção contra tokens inválidos | Atendido e comprovado por HTTP | [AuthHttp.test.ts](../tests/Http/AuthHttp.test.ts) | Nenhuma |
| Senhas não retornadas | Atendido e comprovado no código | [UserRepository.ts](../models/MyDatabaseDB/User/UserRepository.ts) usa `select("-password")` | Nenhuma |
| Consulta de tarefa | Atendido e comprovado | Filtro por owner/responsible/contributors em [TaskRepository.ts](../models/MyDatabaseDB/Task/TaskRepository.ts) | Nenhuma |
| Alteração de tarefa | Atendido e comprovado | Regras por papel em [TaskUpdateService.ts](../features/api/Tasks/services/TaskUpdateService.ts) | Nenhuma |
| Exclusão de tarefa | Atendido e comprovado | Somente owner em [TaskDeleteService.ts](../features/api/Tasks/services/TaskDeleteService.ts) | Nenhuma |
| Alteração/exclusão de usuário | Atendido e comprovado | ID autenticado deve igualar ID solicitado | Nenhuma |
| Consulta de usuário | Parcialmente atendido | Nenhuma restrição implementada no [UserShowService.ts](../features/api/Users/services/UserShowService.ts) | Validar se o requisito deseja consulta aberta; não foi alterada por inexistência de regra contrária |
| Erros sem detalhe interno | Atendido e comprovado por HTTP isolado | [app.ts](../app.ts) usa mensagem genérica no handler 500 | Nenhuma |
| CORS | Atendido e comprovado por HTTP isolado | [app.ts](../app.ts), `CORS_ORIGIN` | Nenhuma |

## 6. Documentação

| Requisito | Situação | Evidência | Pendência |
|---|---|---|---|
| README completo | Atendido | [README.md](../README.md) | Nenhuma |
| OpenAPI local | Atendido | [openapi.yaml](openapi.yaml), rota `/openapi.yaml` | Nenhum parser YAML externo disponível no ambiente |
| Swagger local | Atendido e comprovado por HTTP | Rota `/api-docs` em [app.ts](../app.ts) | Publicação pública |
| Coleção Postman | Atendido localmente | [postman_collection.json](postman_collection.json) | Publicação pública |
| Ambiente Postman | Atendido localmente | [postman_environment.json](postman_environment.json) | Nenhuma |
| Script de token no Postman | Atendido no código da coleção | Script lê `response.data.token` | Não executado por uma aplicação Postman |
| Documentação de status HTTP | Atendido | OpenAPI inclui status das operações | Alguns responses 500 não têm schema completo em todos os caminhos |
| Campos OpenAPI | Atendido | Schemas correspondem às regras; `additionalProperties: false` em task/user update/create | Validar formato do YAML em parser externo |

## 7. Publicação e infraestrutura

| Requisito | Situação | Evidência | Pendência |
|---|---|---|---|
| Repositório GitHub pessoal | Atendido e comprovado | Remoto configurado no repositório local | Nenhuma |
| Publicação Swagger/Postman | Pendente | Nenhuma URL pública configurada | Publicar em host, Postman Docs ou equivalente |
| MongoDB real | Não comprovado | Não executada conexão real | Replica set ou cluster dedicado |
| Integração real HTTP | Não comprovado | HTTP usa mocks em cadastro, autorização e erros | Criar ambiente isolado |

## Problemas encontrados

### Médios

1. Os testes HTTP de cadastro usam `AuthController` real com repositório, senha e
   token simulados. Eles comprovam HTTP/controller/middleware, não persistência.
2. Os testes HTTP de autorização usam `TaskController` e `UserController` reais
   com services simulados. Não exercitam repositórios MongoDB reais.
3. O teste de transação comprova a sequência de mocks e o fluxo de
   `withTransaction`, mas não o commit/rollback real do MongoDB.
4. O `throwlhos` está registrado como middleware, mas não há uso sistêmico da
   API do pacote para lançar erros de domínio.
5. Não há validação contra usuários existentes para `responsible` e
   `contributors` durante criação de tarefa.
6. Nenhum parser YAML externo está instalado ou disponível no ambiente; não foi
   possível declarar uma validação independente do arquivo OpenAPI.

### Informativos

1. Consulta individual de usuário não restringe o solicitante ao próprio usuário.
   Essa é a regra atual do código e não foi alterada.
2. E-mail duplicado no cadastro depende da chave única do MongoDB e pode cair no
   tratamento interno 500; não há verificação explícita antes do `create`.

## Correções realizadas nesta auditoria

- README atualizado para separar os comandos completos de check, lint, testes e diff.
- Schemas OpenAPI de criação/atualização de tarefas e atualização de usuários
  receberam `additionalProperties: false`, refletindo as regras de rejeição de
  campos extras.
- Nenhuma regra de autorização ou funcionalidade foi alterada.
- Nenhum teste existente foi removido.

## Resultados dos comandos

| Comando | Resultado |
|---|---|
| `deno test --allow-env --allow-net=127.0.0.1 --allow-read` | 165 testes aprovados, 47 steps internos, 0 falhas |
| `deno check main.ts` | Aprovado |
| `deno lint` | Aprovado, 54 arquivos |
| `git diff --check` | Aprovado |
| JSON Postman | Ambos válidos |
| OpenAPI por HTTP | `/openapi.yaml` servido corretamente |
| Swagger por HTTP | `/api-docs` servido corretamente |
| YAML por parser externo | Não comprovado |

## Arquivos modificados/criados por etapas anteriores

### Modificados nesta auditoria

- [README.md](../README.md)
- [openapi.yaml](openapi.yaml)

### Modificados nas etapas anteriores

- [.env.example](../.env.example)
- [deno.json](../deno.json)
- [main.ts](../main.ts)
- [TaskCreateService.ts](../features/api/Tasks/services/TaskCreateService.ts)

### Criados nas etapas anteriores

- [app.ts](../app.ts)
- [openapi.yaml](openapi.yaml)
- [postman_collection.json](postman_collection.json)
- [postman_environment.json](postman_environment.json)
- [REQUISITOS_STATUS.md](REQUISITOS_STATUS.md)
- Arquivos `tests/Http/*`.
- Arquivos adicionais de testes de Task e Users.

## Conclusão

O projeto está funcional em nível unitário e HTTP isolado. CRUD, JWT, Bearer,
autorização de tarefas/usuários, CORS, documentação local e testes estão
substancialmente implementados.

Os requisitos que dependem de infraestrutura externa ou integração real
persistente permanecem não comprovados: MongoDB real, replica set, commit/abort
real da transação, integração HTTP completa com repositórios reais e publicação
pública da documentação.

## Integridade

- Nenhum commit foi criado.
- Nenhum push foi realizado.
- Nenhum banco de produção foi acessado.
- Nenhuma credencial real foi utilizada.
- Nenhum teste foi removido.
