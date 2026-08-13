# Arquitetura

## Visão geral

O SurveilTAP é um monólito modular em Next.js. A interface, rotas de API, autenticação e acesso a dados vivem no mesmo deploy, reduzindo a complexidade operacional adequada a um MVP/TCC.

```mermaid
flowchart LR
  UI[App Router e componentes React] --> API[Route Handlers e Server Actions]
  API --> SF[Scryfall API]
  API --> SB[Supabase Auth e PostgreSQL]
  API --> RD[Upstash Redis]
  SB --> RLS[Row Level Security]
```

## Módulos

- `app/`: rotas, layouts, estados de erro/carregamento, APIs e actions.
- `components/`: interface por domínio (`cards`, `decks`, `playtest`, `layout`).
- `lib/scryfall`: consulta, coalescência, limite, normalização e erros.
- `lib/decks`: importação, exportação e validação de decklists.
- `lib/supabase`: clientes tipados de servidor e navegador.
- `types/`: contratos próprios; o formato bruto do Scryfall não atravessa a camada de integração.
- `supabase/migrations`: schema, índices, triggers, RLS e leitura pública por RPC.

## Modelo de dados

```mermaid
erDiagram
  PROFILES ||--o{ DECKS : possui
  DECKS ||--o{ DECK_CARDS : contem
  PROFILES {
    uuid id PK
    text display_name
    text avatar_url
  }
  DECKS {
    uuid id PK
    uuid owner_id FK
    text name
    text format
    deck_visibility visibility
    text share_slug UK
  }
  DECK_CARDS {
    uuid id PK
    uuid deck_id FK
    uuid scryfall_id
    uuid oracle_id
    smallint quantity
    deck_section section
  }
```

## Decisões

### Contratos internos

`CardSummary`, `CardDetails`, `PaginatedCards`, `Deck` e `DeckCard` protegem a interface de alterações no payload externo. Tradução só usa `printed_name`, `printed_text` e `printed_type_line` oficiais.

### Cache e limite

Consultas GET usam cache do Next.js e coalescência em processo. Com credenciais Upstash, o limite distribuído é de oito solicitações por segundo, abaixo da orientação pública do Scryfall.

### Persistência local de rascunho

O rascunho do construtor é preservado no navegador para não perder trabalho antes do login. A persistência oficial usa Supabase e RLS.

### Compartilhamento

Tabelas não possuem política anônima de leitura. Um deck `unlisted` é exposto somente pela função `get_shared_deck(slug)`, evitando que o cliente público liste decks não listados.
