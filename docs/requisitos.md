# Requisitos do MVP

## Funcionais

| ID | Requisito | Evidência técnica |
| --- | --- | --- |
| RF-01 | Pesquisar cartas sem autenticação | `/cartas` e `/api/cards/search` |
| RF-02 | Filtrar e compartilhar o estado da busca | parâmetros na URL |
| RF-03 | Ver detalhes e texto oficial em português | `/cartas/[id]` e busca por `oracle_id`/`lang:pt` |
| RF-04 | Criar e organizar um deck | `/decks/novo` |
| RF-05 | Importar e exportar `.txt` | `lib/decks/decklist.ts` |
| RF-06 | Salvar decks autenticados | server action e Supabase |
| RF-07 | Duplicar e excluir com confirmação | `/decks` |
| RF-08 | Compartilhar por link não listado | `/compartilhar/[slug]` e RPC |
| RF-09 | Testar mão e campo | `/playtest/[id]` |
| RF-10 | Entrar com Google ou magic link | `/login` e `/auth/callback` |

## Não funcionais

- RNF-01: TypeScript estrito e nenhuma entrada externa sem validação.
- RNF-02: WCAG 2.2 AA como referência, com foco visível e navegação por teclado.
- RNF-03: mobile-first, alvos de toque mínimos de 44 px.
- RNF-04: animações respeitam `prefers-reduced-motion`.
- RNF-05: nenhum segredo é versionado.
- RNF-06: imagens de cartas vêm das URLs do Scryfall.
- RNF-07: build reproduzível por `pnpm-lock.yaml` e Node 24.
- RNF-08: `main` e branches remotas permanecem intactas até autorização.

## Fora do MVP

Artigos avançados, fórum, comentários, catálogo comunitário, moderação, monetização e aplicativo nativo permanecem no roadmap.
