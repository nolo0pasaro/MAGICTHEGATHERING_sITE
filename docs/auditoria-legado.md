# Auditoria do legado do SurveilTAP

Data da revisão: 5 de agosto de 2026.

## Escopo e rastreabilidade

O repositório foi clonado a partir de `origin/main`, todas as referências remotas foram atualizadas com `fetch --all --prune` e a reconstrução foi isolada na branch local `feat/reformulacao-surveiltap`. Nenhuma branch remota foi alterada ou mesclada.

| Referência | Commit revisado | Decisão |
| --- | --- | --- |
| `origin/main` | `a8e0670` | Base da reformulação. |
| `origin/2-criar-uma-interface-de-pesquisa-simples-070424` | `ab89368` | Sem trabalho exclusivo atual; não mesclar. |
| `origin/4-pgina-decks` | `ab89368` | Sem trabalho exclusivo atual; não mesclar. |
| `origin/8-construtor-de-decks` | `ab89368` | Sem trabalho exclusivo atual; não mesclar. |
| `origin/Decks-pagina` | `ab89368` | Sem trabalho exclusivo atual; não mesclar. |
| `origin/aar3l-patch-1` | `cab5c43` | Alteração isolada e incompleta em `paginadecks.html`; não mesclar. |

> Observação: `pagDECKBUILDER.html` e `pagDeckBuilder.html` diferem apenas por capitalização. Em Windows, os dois nomes colidem e o checkout do Git aparece modificado imediatamente após o clone. Ambos pertencem ao legado e serão substituídos.

## Diagnóstico técnico

- Não existe manifesto de dependências, processo de build, tipagem, lint, testes ou integração contínua.
- Páginas, experimentos, dados mockados, arquivos vazios e mídia estão misturados na raiz.
- A aplicação usa navegação por HTML independente e repete cabeçalho, estilos e scripts.
- Há seletores frágeis, eventos duplicados, paginação incorreta e funções referenciadas sem implementação.
- O construtor de decks não persiste dados e não modela formato, seção ou cartas multiface.
- A tradução por substituição local pode modificar o significado das regras; ela será removida.
- O layout depende de dimensões fixas e posicionamento absoluto, quebrando em telas móveis.
- Botões baseados em imagem, ausência de nomes acessíveis e foco inconsistente prejudicam teclado e leitores de tela.
- Artes e arquivos relacionados a propriedade intelectual de terceiros não possuem inventário ou atribuição.

## Mapeamento de páginas

| Legado | Função identificada | Destino no produto novo |
| --- | --- | --- |
| `index.html`, `indexoriginal.html`, `PAG.html`, `PAGTESTE.html`, `root/index2.html` | Entrada e experimentos de home | `/` |
| `paginacartas.html`, `paginaprocura.html`, `pagCardSearch.html`, `cartainfo.html` | Busca e detalhes de cartas | `/cartas` e `/cartas/[id]` |
| `paginadecks.html`, `decktest.html`, `d.html` | Lista e protótipos de decks | `/decks` |
| `paginamontedeck.html`, `pagDECKBUILDER.html`, `pagDeckBuilder.html` | Construtor de decks | `/decks/novo` e `/decks/[id]/editar` |
| `artg.html` e blocos de artigos | Conteúdo editorial inicial | Roadmap pós-MVP |
| `testes.html`, `testesaqui.html` | Experimentos manuais | Testes automatizados |
| `mock.js`, `mock.json`, `card.json`, `cards.json`, `script.json` | Dados e scripts exploratórios | Tipos, fixtures e gateway Scryfall |

## Ativos

Os arquivos de mídia antigos não serão copiados para a nova aplicação. Imagens de cartas serão carregadas pelas URLs fornecidas pelo Scryfall. A nova identidade usa ativos próprios do SurveilTAP e ilustrações geradas especificamente para este projeto.

## Evidências visuais

Antes da substituição, a home foi executada localmente e capturada em 1440 px e 390 px. As capturas confirmaram overflow, hierarquia quebrada no mobile, grandes vazios e controles dependentes de imagens.

## Decisão

Reconstruir como monólito modular com Next.js, mantendo apenas o nome SurveilTAP, o símbolo do olho, o roxo, a pesquisa de cartas, os decks, o compartilhamento e o playtest como herança de produto. O histórico Git preserva todo o legado removido desta branch.
