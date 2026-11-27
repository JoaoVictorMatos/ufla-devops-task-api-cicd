# task-api

API REST simples de tarefas (CRUD) + health-check, em Node.js + Express. Serve como microsserviço de exemplo para a atividade de pipeline de CI/CD completo (testes automatizados → build de imagem Docker → deploy em Kubernetes/Nomad).

## Endpoints

| Método | Rota         | Descrição                          |
|--------|--------------|-------------------------------------|
| GET    | `/health`    | Health-check (usado por K8s/Nomad)  |
| GET    | `/tasks`     | Lista todas as tarefas              |
| POST   | `/tasks`     | Cria uma tarefa (`{ "title": "..." }`) |
| GET    | `/tasks/:id` | Busca uma tarefa pelo id            |
| PUT    | `/tasks/:id` | Atualiza `title` e/ou `done`        |
| DELETE | `/tasks/:id` | Remove uma tarefa                   |

Os dados são mantidos em memória (sem banco externo), de propósito, para manter o escopo da atividade focado no pipeline de CI/CD.

## Como executar localmente

Requer Node.js 20+.

```bash
npm install
npm start
```

A API sobe em `http://localhost:3000` (porta configurável via variável de ambiente `PORT`).

Testando manualmente:

```bash
curl http://localhost:3000/health
curl -X POST http://localhost:3000/tasks -H "Content-Type: application/json" -d '{"title":"Estudar DevOps"}'
curl http://localhost:3000/tasks
```

## Como rodar os testes

```bash
npm install
npm test
```

Os testes usam Jest + Supertest e cobrem os casos de sucesso e de erro (400/404) de cada rota.

## Como construir e rodar a imagem Docker

```bash
docker build -t task-api:local .
docker run --rm -p 3000:3000 task-api:local
```

Depois, em outro terminal:

```bash
curl http://localhost:3000/health
```

## Estrutura

```
task-api/
├── src/
│   ├── app.js      # app Express (rotas) — exportado como factory para facilitar os testes
│   ├── server.js   # ponto de entrada, sobe o servidor HTTP
│   └── store.js    # "banco" em memória
├── tests/
│   └── app.test.js # testes automatizados (Jest + Supertest)
├── Dockerfile
└── package.json
```
