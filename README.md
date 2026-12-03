# Atividade — Pipeline de CI/CD completo

Projeto da disciplina de DevOps na Prática (UFLA) para a atividade "Pipeline de CI/CD completo
para um microsserviço". Cobre a Parte 1 do enunciado: microsserviço com testes, pipeline de
CI/CD (teste → build → deploy) no GitHub Actions, manifestos Kubernetes e job HCL do Nomad.

> **Nota sobre a aba "Actions" deste repositório**: a conta do GitHub usada para publicar este
> repositório está com um bloqueio de cobrança (*"account is locked due to a billing issue"*),
> então o GitHub Actions não consegue nem iniciar os runs aqui — isso é uma restrição da conta,
> não um defeito do workflow. Por isso, todo o pipeline (`test` → `build` → `deploy`) foi
> validado localmente com a ferramenta **`act`**, que executa o mesmo arquivo
> `.github/workflows/ci-cd.yml` simulando o ambiente real do GitHub Actions — os três jobs
> rodaram com sucesso, incluindo a criação de um cluster Kubernetes (`kind`) e o deploy real da
> aplicação nele. Assim que o bloqueio de cobrança for resolvido, o mesmo workflow roda
> normalmente nos runners hospedados pelo GitHub, sem nenhuma alteração.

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
└── nomad/
    └── task-api.nomad.hcl         # job do Nomad (modo dev)
```

O roteiro de apresentação da Parte 2 (vídeo explicativo) está em PDF, fora desta pasta, em
`../Roteiro do Video - Semana 5.pdf`.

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
  (via kind); o Nomad foi validado manualmente em modo dev (ver a seção de comandos abaixo).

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

O que **não foi e não pôde ser validado**: a execução real nos runners hospedados pelo GitHub
(login de verdade no GHCR, push real da imagem). O repositório já foi publicado em
`https://github.com/JoaoVictorMatos/ufla-devops-task-api-cicd`, mas a conta está com um
bloqueio de cobrança que impede o GitHub Actions de iniciar qualquer run (ver nota no topo
deste README). O workflow está pronto para rodar normalmente assim que isso for resolvido —
nenhuma alteração de código é necessária.

## Comandos para reproduzir cada etapa

Ver `../Roteiro do Video - Semana 5.pdf` para a lista completa e comentada de comandos —
teste, build, kind, Nomad e `act`.
