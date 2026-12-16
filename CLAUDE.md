# CLAUDE.md — War Mesa

App de apoio para o WAR de tabuleiro (Grow): o tabuleiro fica na mesa; o app resolve **batalhas** (dados, chance de conquista), **reforços** (territórios, continentes, troca de cartas) e **objetivos secretos**. Cada jogador usa o celular; a "TV" é a página `/sala/:code/tv` aberta no Mac e espelhada.

## Estrutura (monorepo npm workspaces, mesmo padrão do `cifrando`)

```
core/   regras do WAR em TS puro (dados, reforço, trocas, objetivos, eventos da sala). Cobertura 100%.
app/    SPA Vite + React + Tailwind v4 + Dexie + vite-plugin-pwa
api/    Next.js só como backend (route handlers + Prisma + Postgres); serve o build do app
```

## Arquitetura

- **Sala = log de eventos.** O estado é sempre `reduceRoomEvents(eventos)` do `core`. Tipos: `player-joined`, `game-started` (só o servidor cria), `setup-completed`, `reinforcements-announced`, `battle-fought`, `attacks-finished`, `turn-ended`, `player-eliminated`, `game-won`.
- **Turno guiado e só para a frente:** `turnPhase` = `reinforce` → `attack` → `regroup` (na 1ª rodada `reinforce` → `finish`, sem ataques). O `core` recusa qualquer evento fora da fase. Com 2 jogadores entra um exército **Neutro** (primeira cor livre, nunca joga).
- **UX:** o celular mostra só a etapa atual (sem abas) com um botão grande para avançar; a TV tem a faixa fixa jogador + etapas e uma frase curta. Texto mínimo: `describeGuide` devolve título + 1 dica curta.
- **Dados animados:** `BattleSequence`/`DiceDuelAnimation` (mesmo componente na TV e no celular); "até o fim" anima no máximo as 3 últimas rolagens.
- **Offline first:** a jogada é calculada no aparelho, entra em `pendingEvents` (Dexie) e aparece na hora. `syncRoom` envia a fila e puxa `GET /api/rooms/:code/events?after=N` (TV a cada 1s, celular a cada 1,5s). Recusa do servidor (4xx) desfaz a jogada e mostra o motivo.
- **O servidor é a autoridade:** `explainRejectedEvent` (core) valida tudo (vez, alvo, dados coerentes com as perdas) dentro de uma transação com `SELECT … FOR UPDATE` na sala. Eventos são idempotentes pelo `id` (uuid do cliente).
- **Objetivos secretos:** sorteados no `POST /start`, gravados em `RoomPlayer.objectiveId`, e só voltam para o dono do token (`GET /objective`). Nunca entram no log público.
- Sessão do jogador = token bearer aleatório por sala (servidor guarda só o hash).

## Comandos

```bash
npm run dev        # api :3000 + app :5173 (proxy /api)
npm test           # core (100%), app, api (integração precisa de TEST_DATABASE_URL)
npm run typecheck
npm run lint
```

Banco local: `createdb war_mesa war_mesa_test`, `api/.env` com `DATABASE_URL`, `npx prisma migrate dev` em `api/`.

## Distribuição

- Web/PWA: https://war-mesa.vercel.app (Vercel, root `api`, install `cd .. && npm ci --include=dev`; banco Neon `war-mesa`, sa-east-1). Push na `main` publica.
- CI (`.github/workflows/ci.yml`, repo **público** para Actions grátis): testes → APK (Capacitor, chave fixa em `~/.war-mesa/`, secrets `ANDROID_*`) com smoke test no emulador → `galenomoon/war-mesa-releases`; `.dmg` (Tauri) no runner próprio do Mac (`~/actions-runner/war-mesa`, label `war-mesa-mac`) → `galenomoon/war-mesa-mac-releases`.
- Cascas nativas usam `VITE_API_BASE_URL` (= variável `API_ORIGIN`); o QR da TV aponta para essa origem.

## Regras

- Regra de jogo só no `core/`; o app chama, nunca reimplementa (ex.: a prévia de reforço aplica o evento com `applyRoomEvent`).
- Um componente por arquivo, kebab-case; `_components`/`_constants`/`_utils` por rota.
- Cores só pelos tokens de `app/src/styles/theme.css`. Ícones `lucide-react`.
- Mensagens de erro dizem exatamente o porquê.
- Sem comentários no código.
