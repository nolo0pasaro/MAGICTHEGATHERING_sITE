# Retomar o SurveilTAP em outro PC

## 1. Preparar a máquina

Instale:

- Git;
- Node.js 24 LTS;
- Codex, autenticado com a mesma conta;
- pnpm 11.9.0 (`corepack prepare pnpm@11.9.0 --activate` quando o Corepack estiver disponível, ou pela instalação oficial do pnpm).

## 2. Clonar a branch publicada

```powershell
git clone --branch feat/reformulacao-surveiltap --single-branch https://github.com/nolo0pasaro/MAGICTHEGATHERING_sITE.git SurveilTAP
Set-Location SurveilTAP
pnpm install
Copy-Item .env.example .env.local
pnpm check
pnpm dev
```

O modo visual, a busca de cartas, o rascunho local e o playtest funcionam sem credenciais externas. Salvar decks, autenticar e compartilhar exigem configurar Supabase; o cache distribuído exige Upstash.

## 3. Variáveis que não viajam pelo Git

O `.env.local` é ignorado de propósito e nunca deve ser enviado ao GitHub. Se o PC antigo tiver credenciais reais, transfira-as por um gerenciador de senhas ou outro canal privado e preencha o novo `.env.local` a partir de `.env.example`.

## 4. Contexto para o Codex

Abra a pasta clonada como workspace. O repositório contém `AGENTS.md`, `README.md`, `design-qa.md` e a pasta `docs/`, que registram arquitetura, requisitos, decisões visuais, riscos e validação.

Se esta mesma tarefa não aparecer no histórico do outro PC, crie uma nova tarefa dentro do workspace e use:

> Continue a reformulação do SurveilTAP na branch `feat/reformulacao-surveiltap`. Antes de alterar qualquer coisa, leia `AGENTS.md`, `README.md`, `design-qa.md` e toda a pasta `docs/`; rode `git status`, `git log --oneline -10` e `pnpm check`. Preserve a direção visual e não faça merge na `main` sem minha autorização.

## 5. Fluxo recomendado

```powershell
git switch feat/reformulacao-surveiltap
git pull --ff-only
git status
pnpm dev
```

Antes de trocar novamente de computador, faça commit e push de tudo que deseja transportar. Arquivos não versionados, `.env.local`, dados do navegador e rascunhos em `localStorage` permanecem apenas na máquina onde foram criados.
