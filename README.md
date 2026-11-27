# Atividade — Pipeline de CI/CD completo

Projeto da disciplina de DevOps na Prática (UFLA) para a atividade "Pipeline de CI/CD completo
para um microsserviço". Cobre a Parte 1 do enunciado: microsserviço com testes, pipeline de
CI/CD (teste → build → deploy) no GitHub Actions, manifestos Kubernetes e job HCL do Nomad.

## Estrutura

```
Semana 5 - Pipeline CICD/
├── task-api/                      # microsserviço Node.js + Express (ver task-api/README.md)
│   ├── src/                       # código da aplicação
│   ├── tests/                     # testes automatizados (Jest + Supertest)
│   └── Dockerfile
├── .github/workflows/ci-cd.yml    # pipeline de CI/CD (teste, build, deploy)
├── k8s/
│   ├── deployment.yaml            # Deployment (2 réplicas, probes de /health)
│   └── service.yaml               # Service ClusterIP expondo a porta 80 → 3000
├── nomad/
│   └── task-api.nomad.hcl         # job do Nomad (modo dev)
└── ROTEIRO-VIDEO.md               # roteiro para a Parte 2 (vídeo explicativo)
```

## Decisões de arquitetura (resumo para o vídeo)

- **Microsserviço**: Node.js + Express, API de tarefas (CRUD) em memória, sem dependências
  externas (sem banco de dados), para manter o foco da atividade no pipeline, não na aplicação.
- **Pipeline**: 3 jobs encadeados no GitHub Actions — `test` → `build` → `deploy`, cada um
  dependendo do anterior (`needs:`). A imagem passa de um job para o outro como *artifact*
  (`docker save` → upload → download → `docker load`), simulando como seria em um pipeline real
  multi-runner.
- **Publicação da imagem**: no job `build`, o workflow faz login no GitHub Container Registry
  (GHCR) e publica `ghcr.io/<owner>/task-api:latest` e `:<sha>`. Essa etapa só roda de verdade no
  GitHub (precisa do repositório remoto existir); ao validar localmente com `act`, ela é pulada
  automaticamente (variável `ACT`, definida pelo próprio `act`) e o restante do pipeline continua
  normalmente a partir da imagem construída localmente.
- **Deploy**: em vez de depender de um cluster externo, o job `deploy` cria um cluster **kind**
  efêmero dentro do próprio runner do GitHub Actions, carrega a imagem construída e aplica os
  manifestos — ou seja, é um deploy real a cada execução do pipeline, sem infraestrutura externa.
- **Kubernetes vs. Nomad**: os manifestos K8s (`k8s/`) e o job do Nomad (`nomad/`) descrevem o
  *mesmo* deploy (mesma imagem, mesma porta, mesmo health-check) em duas ferramentas diferentes,
  para fins de comparação/aprendizado — o pipeline do GitHub Actions usa o caminho Kubernetes
  (via kind); o Nomad foi validado manualmente em modo dev (ver `ROTEIRO-VIDEO.md` e a seção de
  comandos abaixo).

## O que foi validado nesta sessão (de verdade, não só escrito)

- ✅ `npm test` — 11 testes passando (Jest + Supertest).
- ✅ `docker build` + `docker run` — container sobe, `/health`, `POST /tasks` e `GET /tasks`
  respondem corretamente.
- ✅ Cluster **kind** real: imagem carregada, `kubectl apply`, rollout concluído, pods
  `Running`/`Ready`, serviço respondendo a `/health` e `POST /tasks` de dentro do cluster.
- ✅ **Nomad** em modo dev real (`nomad agent -dev`): job registrado, deployment
  `successful`, serviço respondendo em `http://localhost:3000/health` e `POST /tasks`.
- ✅ Pipeline completo do GitHub Actions validado localmente com **`act`** (evento `push`):
  os 3 jobs (`test`, `build`, `deploy` — este último criando seu próprio cluster kind dentro do
  "runner" e repetindo a validação do deploy) rodaram do início ao fim com sucesso.

O que **não foi e não pôde ser validado** nesta sessão: a execução real no GitHub Actions
hospedado pela GitHub (login de verdade no GHCR, push real da imagem) — isso depende de existir
um repositório remoto no GitHub, o que ainda não foi criado. O workflow está pronto para isso:
basta criar o repositório no GitHub, dar `git push`, e o pipeline roda normalmente (a etapa de
login/push do GHCR só é pulada durante a validação local com `act`).

## Comandos para reproduzir cada etapa

Ver a seção final da resposta que acompanha este projeto (ou `ROTEIRO-VIDEO.md`) para a lista
completa e comentada de comandos — teste, build, kind, Nomad e `act`.
