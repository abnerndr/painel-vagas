# Painel de Vagas

Aplicação web pessoal de **Abner Ananias** para centralizar a configuração de buscas de vagas, o histórico do assistente **Recruit** e o acompanhamento de candidaturas.

Stack: Next.js (App Router), TypeScript, Tailwind, shadcn/ui, Drizzle ORM e PostgreSQL (Neon na Vercel).

## Desenvolvimento local

```bash
npm install
cp .env.example .env
npm run db:push
npm run dev -- --port 43123
```

Opcional — importar backup do Recruit em `seed-data/`:

```bash
mkdir -p seed-data && tar -xzf seed-vagas.tar.gz -C seed-data
npm run import:seed
```

## Deploy na Vercel

1. Conecte o repositório.
2. Adicione Neon Postgres no Marketplace e vincule `DATABASE_URL`.
3. Configure `APP_PASSWORD`, `SESSION_SECRET` e `API_TOKEN`.
4. Rode `npm run db:push` contra o banco de produção.
5. Rode `npm run import:seed` com o backup extraído.

## API (Bearer `API_TOKEN`)

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/config` | Configuração atual |
| GET | `/api/vagas/keys` | Chaves de dedupe |
| POST | `/api/vagas` | Upsert de vagas (`vagasPostSchema`) |
| POST | `/api/execucoes` | Registro de execução diária |

Exemplo:

```bash
curl -sS -H "Authorization: Bearer $API_TOKEN" https://SEU_DOMINIO/api/config
```

Schemas Zod: `src/lib/validations.ts`.
