# SurveilTAP

MVP acadêmico para pesquisar cartas, construir decks e testar estratégias de Magic: The Gathering em português.

> Projeto de fã não oficial, sem vínculo, patrocínio ou aprovação da Wizards of the Coast. Magic: The Gathering e suas marcas pertencem aos respectivos titulares. Os dados e imagens de cartas são fornecidos pelo Scryfall.

## Stack

- Node.js 24 LTS, Next.js App Router, React e TypeScript estrito
- Tailwind CSS 4 e tokens próprios
- Supabase (PostgreSQL, Auth e RLS)
- Scryfall API, Upstash Redis e Vercel
- Vitest, Testing Library, Playwright e axe

## Início rápido no Windows

```powershell
corepack enable
pnpm install
Copy-Item .env.example .env.local
pnpm dev
```

Acesse `http://localhost:3000`.

## Scripts

| Comando | Objetivo |
| --- | --- |
| `pnpm dev` | Ambiente de desenvolvimento |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript estrito |
| `pnpm test` | Testes unitários e de componentes |
| `pnpm test:e2e` | Testes Playwright |
| `pnpm build` | Build de produção |
| `pnpm check` | Lint, tipos, testes e build |

## Variáveis

Consulte [`.env.example`](./.env.example). O modo visual e a busca pública funcionam sem Supabase ou Redis. Autenticação, persistência e limitação distribuída exigem as credenciais correspondentes.

## Documentação

- [`docs/auditoria-legado.md`](./docs/auditoria-legado.md)
- [`docs/direcao-visual.md`](./docs/direcao-visual.md)
- [`docs/arquitetura.md`](./docs/arquitetura.md)
- [`docs/requisitos.md`](./docs/requisitos.md)
- [`docs/testes-e-riscos.md`](./docs/testes-e-riscos.md)
- [`docs/retomada-outro-pc.md`](./docs/retomada-outro-pc.md)

## Estado

A reformulação está publicada e isolada em `feat/reformulacao-surveiltap`. Lint, tipos, 7 testes, build e revisão visual passaram antes da publicação. A `main` permanece intacta até a revisão e o merge.

## Licença

Nenhuma licença open source foi definida. A autoria e os direitos devem ser formalizados pela equipe universitária antes de qualquer licenciamento.
