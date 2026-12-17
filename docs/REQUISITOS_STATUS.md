# Estado dos requisitos

| Requisito | Classificação | Evidência |
|---|---|---|
| Conexão MongoDB parametrizada por ambiente | Atendido e comprovado no código | [database.ts](../config/database.ts) e `MONGODB_URI` no `.env.example`; conexão real não foi executada nesta etapa |
| CRUD de tarefas | Atendido e comprovado por testes unitários e HTTP mockado | [TaskRouter.ts](../features/api/Tasks/TaskRouter.ts), [TaskController.ts](../features/api/Tasks/TaskController.ts) |
| CRUD de usuários | Atendido e comprovado no código e nos testes | [UserRouter.ts](../features/api/Users/UserRouter.ts), [UserController.ts](../features/api/Users/UserController.ts) |
| JWT para autorização | Atendido e comprovado por testes HTTP | [TokenService.ts](../features/auth/Auth/services/TokenService.ts), [AuthMiddleware.ts](../features/auth/middleware/AuthMiddleware.ts) |
| Bearer Token obrigatório | Atendido e comprovado por testes HTTP | Todas as rotas `/api` |
| Token reutilizável no Postman | Atendido localmente | Coleção salva `data.token` na variável `token` |
| Operação atômica com session/transaction | Atendido no código; não comprovado em MongoDB real | [TaskCreateService.ts](../features/api/Tasks/services/TaskCreateService.ts) |
| Cobertura positiva e negativa dos controllers | Parcialmente atendido | Testes unitários e HTTP existem, mas não há cobertura HTTP real de todas as integrações com MongoDB |
| Pacote responser | Atendido no código | Middleware registrado em [app.ts](../app.ts) |
| Pacote request-check | Atendido no código | Utilizado nas regras de tarefas e usuários |
| Pacote morgan | Atendido no código | Middleware registrado em [app.ts](../app.ts) |
| Pacote isness | Atendido no código | Utilizado em IDs e e-mails |
| Pacote throwlhos | Parcialmente atendido | Middleware registrado, mas não há lançamento sistemático em todos os serviços |
| README mínimo | Atendido | [README.md](../README.md) |
| OpenAPI local | Atendido | [openapi.yaml](openapi.yaml) e rota `/openapi.yaml` |
| Interface Swagger local | Atendido no código | Rota `/api-docs` |
| Coleção Postman | Atendido localmente | [postman_collection.json](postman_collection.json) |
| Ambiente Postman | Atendido localmente | [postman_environment.json](postman_environment.json) |
| Documentação publicada publicamente | Pendente | O projeto possui documentação local; não há URL pública confirmada |
| Integração real com MongoDB | Não comprovada | Não foram executadas operações em banco real |
| Publicação pública de Swagger ou Postman | Pendente | Arquivos locais não equivalem a publicação pública |
| CORS seguro por ambiente | Atendido no código e testado por HTTP mockado | `CORS_ORIGIN` em [.env.example](../.env.example) |

## Limitações

- A transação foi comprovada apenas em testes unitários com mocks.
- Os testes HTTP não iniciam conexão MongoDB.
- A documentação pública ainda não possui endereço confirmado.
