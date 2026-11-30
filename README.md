# Painel de Vagas

Aplicação web pessoal de **Abner Ananias** para centralizar a configuração de buscas de vagas, o histórico do assistente **Recruit** e o acompanhamento de candidaturas.

Stack: Next.js (App Router), TypeScript, Tailwind, shadcn/ui, Drizzle ORM e PostgreSQL (Neon na Vercel).

O histórico de seed (`private/seed-data/`) já está versionado no repositório (não é servido por HTTP).

## Desenvolvimento local

```bash
npm install
cp .env.example .env
npm run db:push
npm run import:seed
npm run dev -- --port 43123
```

## Repositório

**GitHub:** https://github.com/abnerndr/painel-vagas

**Produção (Vercel):** https://painel-vagas-abner.vercel.app

## Deploy na Vercel (com Neon)

1. Importe o repositório na Vercel ([importar `abnerndr/painel-vagas`](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fabnerndr%2Fpainel-vagas) — faça login na Vercel antes).
2. No **Marketplace**, adicione **Neon Postgres** e vincule `DATABASE_URL` ao projeto.
3. Defina as secrets do painel:
   - `APP_PASSWORD` — senha do login
   - `SESSION_SECRET` — ≥ 16 caracteres
   - `API_TOKEN` — token do assistente Recruit
4. **Schema:** na Vercel, o `npm run build` aplica automaticamente as migrations em `migrations/` quando `DATABASE_URL` está definida. Localmente ou fora da Vercel: `npm run db:push` ou `npm run db:migrate` (com `DATABASE_URL` exportada).

5. **Importar o histórico** — escolha uma opção:

**A) Na sua máquina** (recomendado se você já tem Node):

```bash
export DATABASE_URL="postgresql://..."   # mesma URL de produção
export SEED_DIR=./private/seed-data      # opcional; default é ./private/seed-data
npm run import:seed
```

**B) Depois do deploy** (sem acesso local ao banco), chame uma vez o endpoint protegido — lê `private/seed-data/` do deploy:

```bash
curl -sS -X POST \
  -H "Authorization: Bearer $API_TOKEN" \
  https://SEU_DOMINIO.vercel.app/api/admin/import-seed
```

Resposta: `{ ok, created, updated, skipped, porDia, totalVagas }`. Idempotente: pode repetir.

6. Faça o deploy (`git push` dispara build na Vercel).

## API (Bearer `API_TOKEN`)

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/config` | Configuração atual |
| GET | `/api/vagas/keys` | Chaves de dedupe (entregues + descartes) |
| POST | `/api/vagas` | Upsert de vagas |
| POST | `/api/execucoes` | Registro de execução diária |
| POST | `/api/admin/import-seed` | Importação one-shot do `private/seed-data/` commitado |

Exemplo:

```bash
curl -sS -H "Authorization: Bearer $API_TOKEN" https://SEU_DOMINIO/api/config
```

Schemas Zod: `src/lib/validations.ts`.

## Scripts

| Script | Descrição |
|--------|-----------|
| `npm run db:push` | Aplica schema no Postgres |
| `npm run db:migrate` | Migrations Drizzle |
| `npm run import:seed` | Importa `private/seed-data/` |
| `npm run build` | Build de produção |