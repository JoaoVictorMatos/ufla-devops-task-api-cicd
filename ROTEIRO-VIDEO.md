# Roteiro — Vídeo explicativo (Parte 2, 50 pontos)

Roteiro curto para guiar a gravação. Grave em tela, mostrando o terminal, o VS Code (ou editor)
e, quando pedido, saída de comandos reais — não precisa decorar, só seguir a ordem. Tempo total
sugerido: 8–12 minutos.

Antes de gravar, veja a seção "Checklist antes de gravar" no fim deste arquivo.

---

## 1. Explicação do CI/CD (≈2–3 min) — vale 15 pontos

Fale, mostrando o arquivo `.github/workflows/ci-cd.yml` aberto no editor:

1. **O que é o microsserviço**: "task-api", uma API REST de tarefas (CRUD) em Node.js +
   Express, com testes automatizados — escolhida de propósito simples, sem banco de dados
   externo, para o foco ficar no pipeline.
2. **Visão geral do pipeline**: 3 etapas (*jobs*) encadeadas — `test` → `build` → `deploy`,
   cada uma só rodando se a anterior passar (`needs:` no YAML). Aponte isso no arquivo.
3. **Decisões tomadas** (explique o "porquê" de cada uma — isso é o que a correção quer ver):
   - Por que **GitHub Actions**: integração nativa com o GitHub, sem precisar de infraestrutura
     de CI própria.
   - Por que a imagem passa entre jobs como **artifact** (`docker save`/`docker load`) em vez de
     reconstruir: cada job do GitHub Actions roda numa máquina (runner) isolada e nova — não tem
     como o job `deploy` "ver" a imagem que o job `build` criou, a não ser que seja explicitamente
     passada entre eles.
   - Por que o **deploy cria seu próprio cluster kind dentro do runner**: assim o pipeline não
     depende de nenhum cluster externo/fixo — cada execução do pipeline é independente e
     reproduzível, e o deploy é testado de verdade a cada vez, não só "simulado".
   - Por que a publicação no **GHCR (GitHub Container Registry)** é condicional (pulada quando
     roda localmente via `act`, variável `ACT`): localmente não existe repositório remoto nem
     credencial real; no GitHub Actions de verdade essa condição desaparece e a imagem é
     publicada normalmente.

## 2. Demonstração do pipeline rodando (≈4–5 min) — vale 15 pontos

Rode, no terminal, de dentro da pasta `Semana 5 - Pipeline CICD`, **com a tela compartilhada**:

```bash
act push -P ubuntu-latest=catthehacker/ubuntu:act-latest --artifact-server-path /tmp/act-artifacts
```

Enquanto roda (leva ~1–2 min), vá narrando o que está acontecendo na tela, na ordem:

1. **Job `test`**: `npm ci` instalando dependências, depois `npm test` — mostre os 11 testes
   passando (Jest). Diga o que cada grupo de teste cobre (rotas de sucesso e de erro 400/404).
2. **Job `build`**: Docker Buildx construindo a imagem a partir do `Dockerfile` do `task-api/`;
   depois a imagem é exportada (`docker save`) e publicada como artifact para o próximo job.
3. **Job `deploy`**: baixa o artifact, `docker load` da imagem, cria um cluster **kind**
   efêmero, carrega a imagem nele (`kind load docker-image`), aplica `kubectl apply -f k8s/`,
   espera o rollout (`kubectl rollout status`) e finalmente roda um pod `curl` temporário que
   chama `/health` dentro do cluster — comprovando que o serviço está de pé.
4. No final, aponte os `🏁 Job succeeded` dos três jobs — pipeline completo, do início ao fim,
   com sucesso.

Se quiser, comente rapidamente: "isto está rodando localmente com a ferramenta `act`, que
simula o ambiente do GitHub Actions; o mesmo workflow, sem alterações, roda no GitHub de verdade
quando o repositório for publicado lá — a única etapa que muda de comportamento é a publicação
da imagem no GHCR, que depende de um repositório remoto existir."

## 3. Explicação do deploy — manifestos K8s e Nomad (≈3–4 min) — vale 10 pontos

### Kubernetes

Abra `k8s/deployment.yaml` e `k8s/service.yaml` e explique:

- `Deployment` com 2 réplicas do container `task-api:local`, expondo a porta `3000`.
- `readinessProbe`/`livenessProbe` apontando para `/health` — é assim que o Kubernetes sabe se o
  pod está pronto para receber tráfego e se precisa reiniciá-lo.
- `requests`/`limits` de CPU e memória — garante que o pod não consome recursos ilimitados.
- `Service` do tipo `ClusterIP`, selecionando os pods por `app: task-api`, expondo a porta `80`
  internamente mapeada para a porta `3000` dos containers.

Demonstre rodando (se o cluster já não estiver de pé, recrie com os comandos da seção abaixo):

```bash
kubectl get pods,svc
kubectl logs -l app=task-api --tail=20
```

### Nomad

Abra `nomad/task-api.nomad.hcl` e explique:

- Mesma aplicação, mesma imagem, descrita agora como um **job** do Nomad em HCL.
- `network { mode = "host" }`: escolhido para a validação local porque evita a necessidade de
  plugins CNI (que não vêm instalados por padrão no `nomad agent -dev`) — simplifica o teste
  numa máquina local sem infraestrutura adicional.
- `service { check { type = "http", path = "/health" } }`: o próprio Nomad monitora a saúde do
  serviço, assim como o `readinessProbe` faz no Kubernetes.
- `restart`: política de reinício em caso de falha.

Demonstre rodando os comandos da seção "Nomad" abaixo e mostrando `nomad job status task-api` e
um `curl http://localhost:3000/health` respondendo.

## 4. Fechamento — clareza e organização (vale 10 pontos, transversal)

- Mantenha um fio condutor: decisão → por quê → demonstração. Não leia o roteiro literalmente,
  fale com suas palavras.
- Evite silêncios longos enquanto um comando roda — vá explicando o que vai aparecer a seguir.
- Encerre resumindo em 1–2 frases: "o pipeline testa, constrói e faz deploy automaticamente a
  cada push; o mesmo deploy foi descrito tanto em Kubernetes quanto em Nomad, e tudo isso foi
  validado rodando de verdade nesta máquina antes da gravação."

---

## Checklist antes de gravar

- [ ] Terminal com fonte grande o suficiente para ler na gravação.
- [ ] Pasta aberta: `cd "/home/joaomatos/Documents/Facul/2026-2/Devops/Semana 5 - Pipeline CICD"`.
- [ ] Nenhum cluster `kind` nem job `nomad` "sujo" de uma sessão anterior rodando (ver comandos
      de limpeza na lista de comandos a seguir, se precisar).
- [ ] Testou rodar `act push ...` uma vez antes de gravar, para aquecer o cache de imagens
      Docker do `act` (a primeira execução baixa imagens grandes e pode demorar bem mais).
