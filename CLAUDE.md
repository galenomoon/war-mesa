# CLAUDE.md — War Mesa

App de apoio para o WAR de tabuleiro (Grow): o tabuleiro fica na mesa; o app resolve **batalhas** (dados, chance de conquista), **reforços** (territórios, continentes, troca de cartas) e **objetivos secretos**. Cada jogador usa o celular; a "TV" é a página `/sala/:code/tv` aberta no Mac e espelhada.

## Estrutura (monorepo npm workspaces, mesmo padrão do `cifrando`)

```
core/   regras do WAR em TS puro (dados, reforço, trocas, objetivos, eventos da sala). Cobertura 100%.
app/    SPA Vite + React + Tailwind v4 + Dexie + vite-plugin-pwa
api/    Next.js só como backend (route handlers + Prisma + Postgres); serve o build do app
```

## Arquitetura

- **Sala = log de eventos.** O estado é sempre `reduceRoomEvents(eventos)` do `core`. Tipos: `player-joined`, `game-started` (só o servidor cria), `battle-fought`, `reinforcements-announced`, `turn-ended`, `player-eliminated`.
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

## Regras

- Regra de jogo só no `core/`; o app chama, nunca reimplementa (ex.: a prévia de reforço aplica o evento com `applyRoomEvent`).
- Um componente por arquivo, kebab-case; `_components`/`_constants`/`_utils` por rota.
- Cores só pelos tokens de `app/src/styles/theme.css`. Ícones `lucide-react`.
- Mensagens de erro dizem exatamente o porquê.
- Sem comentários no código.
