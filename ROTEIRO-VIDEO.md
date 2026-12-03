# Roteiro do vídeo (para ler na gravação)

Como usar: o texto normal é para você **ler em voz alta**, do jeito que está. As linhas
marcadas com `[MOSTRAR: ...]` são indicações de tela — não leia essas, só faça o que elas dizem
(abrir um arquivo, rodar um comando). Tempo total: cerca de 9 minutos.

---

## Parte 1 — Introdução e explicação do CI/CD

[MOSTRAR: abra o arquivo `.github/workflows/ci-cd.yml` no editor]

> "Nesta atividade eu construí um pipeline de CI/CD completo para um microsserviço.
>
> O microsserviço se chama task-api: é uma API de tarefas, feita em Node.js com Express, com
> testes automatizados. Escolhi algo simples, sem banco de dados, para o foco ficar no pipeline,
> que é o que está sendo avaliado aqui.
>
> O pipeline roda no GitHub Actions e tem três etapas, uma dependendo da anterior: teste,
> depois build, depois deploy. Se o teste falhar, o build nem começa. Se o build falhar, o
> deploy nem começa."

[MOSTRAR: aponte com o mouse para os três jobs no arquivo: `test`, `build`, `deploy`]

> "Agora vou explicar três decisões importantes que tomei:
>
> Primeiro: por que GitHub Actions? Porque ele já vem integrado ao GitHub, sem precisar montar
> nenhum servidor de CI por fora.
>
> Segundo: a imagem Docker criada no job de build precisa chegar até o job de deploy. Só que no
> GitHub Actions cada job roda numa máquina nova e isolada. Então eu salvo a imagem, subo ela
> como um artefato, e o job de deploy baixa esse artefato antes de usar a imagem.
>
> Terceiro, e mais importante: o job de deploy não depende de nenhum servidor fixo. Ele cria um
> cluster Kubernetes novinho, do zero, dentro do próprio runner do GitHub Actions, usando uma
> ferramenta chamada kind. Isso quer dizer que todo deploy é um deploy de verdade, testado do
> início, e não precisa de nenhuma infraestrutura externa."

---

## Parte 2 — Demonstração do pipeline rodando

> "Agora eu vou mostrar o pipeline rodando de ponta a ponta. Como ainda não publiquei este
> projeto no GitHub, estou usando uma ferramenta chamada act, que roda o mesmo arquivo de
> workflow aqui na minha máquina, simulando exatamente o que o GitHub Actions faria. O arquivo
> do pipeline é o mesmo, sem nenhuma alteração — quando eu publicar o repositório no GitHub, ele
> roda do mesmo jeito lá."

[MOSTRAR: no terminal, dentro da pasta do projeto, digite e rode:]

```bash
act push -P ubuntu-latest=catthehacker/ubuntu:act-latest --artifact-server-path /tmp/act-artifacts
```

[MOSTRAR: enquanto o comando roda (leva 1 a 2 minutos), vá narrando cada parte conforme ela
aparece na tela]

> "Essa primeira parte é o job de teste: ele instala as dependências e roda a suíte de testes
> automatizados. São onze testes, cobrindo tanto os casos de sucesso quanto os de erro de cada
> rota da API."

[MOSTRAR: espere aparecer a parte do build]

> "Agora é o job de build: ele constrói a imagem Docker da aplicação a partir do Dockerfile, e
> depois salva essa imagem para passar para o próximo job."

[MOSTRAR: espere aparecer a parte do deploy]

> "E por fim o job de deploy: ele baixa a imagem, cria o cluster Kubernetes do zero, carrega a
> imagem dentro dele, aplica os manifestos, espera a aplicação subir, e no final faz uma
> chamada de teste direto na API, de dentro do cluster, para confirmar que o serviço está
> respondendo."

[MOSTRAR: quando o comando terminar, aponte os três "Job succeeded" na tela]

> "E aqui está: os três jobs terminaram com sucesso. O pipeline rodou do início ao fim, de
> verdade — teste, build e deploy, sem nenhuma etapa simulada ou pulada."

---

## Parte 3 — Explicação do deploy: Kubernetes e Nomad

[MOSTRAR: abra `k8s/deployment.yaml`]

> "Agora vou explicar como o deploy é feito. Criei dois manifestos de Kubernetes.
>
> O primeiro é o Deployment: ele diz para o Kubernetes manter duas cópias da aplicação
> rodando ao mesmo tempo. Também configurei duas verificações de saúde, chamadas de
> readiness e liveness probe: elas chamam a rota de health da API de tempos em tempos, para o
> Kubernetes saber se a aplicação está pronta para receber tráfego, e reiniciar o container
> automaticamente se ela parar de responder."

[MOSTRAR: abra `k8s/service.yaml`]

> "O segundo manifesto é o Service: ele cria um ponto de acesso único e estável para as duas
> cópias da aplicação, distribuindo as requisições entre elas."

[MOSTRAR: se quiser demonstrar rodando de novo, use os comandos da seção final deste arquivo]

[MOSTRAR: abra `nomad/task-api.nomad.hcl`]

> "Além do Kubernetes, também fiz o deploy da mesma aplicação usando o Nomad, que é outra
> ferramenta de orquestração, mais simples. O job do Nomad descreve a mesma coisa: qual imagem
> rodar, em qual porta, e como verificar se a aplicação está saudável. A diferença é que, para
> testar o Nomad na minha máquina sem precisar configurar rede extra, eu usei o modo de rede
> 'host', que é mais direto para esse tipo de teste local."

---

## Parte 4 — Encerramento

> "Resumindo: construí uma API simples com testes automatizados, um pipeline de CI/CD no
> GitHub Actions que testa, constrói e faz deploy automaticamente, e descrevi esse mesmo deploy
> de duas formas, em Kubernetes e em Nomad. Tudo isso eu testei de verdade nesta máquina antes
> de gravar o vídeo, incluindo o pipeline completo, o cluster Kubernetes e o Nomad rodando. É
> isso, obrigado."

---

## Comandos de apoio, se quiser demonstrar o Kubernetes e o Nomad rodando ao vivo

Kubernetes:

```bash
kind create cluster --name task-api-demo
kind load docker-image task-api:local --name task-api-demo
kubectl apply -f k8s/
kubectl rollout status deployment/task-api
kubectl get pods,svc
```

Nomad:

```bash
nomad agent -dev &
nomad job run nomad/task-api.nomad.hcl
nomad job status task-api
curl http://localhost:3000/health
```

## Antes de gravar

- Deixe o terminal com letra grande.
- Abra o terminal já dentro da pasta do projeto.
- Rode o comando `act push ...` uma vez antes de gravar, só para a primeira execução (que baixa
  imagens grandes) não acontecer durante a gravação.
