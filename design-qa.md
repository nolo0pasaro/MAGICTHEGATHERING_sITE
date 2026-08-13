# Design QA — SurveilTAP

## Evidências

- Verdade visual da home: `C:/Users/juan/.codex/generated_images/019fd225-b2a5-7160-a3ae-07d3d41f9b4c/exec-ee515b0c-9235-408d-9843-6996c3b7df98.png`.
- Verdade visual da busca: `C:/Users/juan/.codex/generated_images/019fd225-b2a5-7160-a3ae-07d3d41f9b4c/exec-99adbe57-2d28-4932-bd68-fbb8bda17403.png`.
- Referência do bloco de deck: `C:/Users/juan/.codex/generated_images/019fd225-b2a5-7160-a3ae-07d3d41f9b4c/exec-9b947907-1239-4617-84af-c5f3998a0f97.png`.
- Referência do rodapé: `C:/Users/juan/AppData/Local/Temp/codex-clipboard-38c8c550-36db-43b7-94b4-050fa18e1ba1.png`.
- Implementação desktop da home: `docs/evidence/home-desktop-1440.png`.
- Implementação desktop da busca: `docs/evidence/cards-desktop-1440.png`.
- Implementação mobile: `docs/evidence/home-mobile-390.png`, `docs/evidence/menu-mobile-390.png` e `docs/evidence/cards-mobile-390.png`.
- Comparações na mesma imagem: `docs/evidence/comparison-home.png` e `docs/evidence/comparison-cards.png`.

## Normalização

- Desktop: viewport CSS de 1440 × 1024 px, densidade 1, captura de viewport sem moldura do navegador.
- Mobile: viewport CSS de 390 × 844 px, densidade 1, captura de viewport sem moldura.
- Referências desktop: 1536 × 1024 px. Foram ajustadas proporcionalmente para 720 × 512 px ao lado das capturas de implementação, sem distorção.
- Capturas desktop: 1425 × 1014 px úteis retornados pelo navegador integrado; ajustadas proporcionalmente para o mesmo quadro de 720 × 512 px.
- Estado da home: visitante, tema escuro, topo da página.
- Estado da busca: consulta `lightning`, resultados reais do Scryfall e painel de deck local.

## Comparação visual final

### Visão completa

- Tipografia: a combinação Cormorant/Inter preserva a hierarquia editorial da referência, com peso óptico adequado e quebras equivalentes no desktop e no mobile.
- Ritmo e layout: navegação, divisão hero/arte, busca e painel lateral acompanham a estrutura selecionada. A home revela o início de “Construa seu deck” no primeiro viewport após o ajuste de altura.
- Cores: fundo quase preto, superfícies violetas discretas, bordas suaves e CTA roxo mantêm o contraste e a direção visual original.
- Imagens: hero, versos de cartas e emblema são arquivos raster próprios, nítidos e coerentes entre si; cartas reais usam URLs oficiais do Scryfall.
- Conteúdo: textos preservam o objetivo do produto, em português, sem copiar marcas ou conteúdo textual fictício da referência.

### Regiões focadas

- Hero/home: título, campo de busca, CTA e composição de cartas foram comparados em `comparison-home.png`.
- Busca/deck: filtros, densidade da grade, cards, seleção ativa e painel lateral foram comparados em `comparison-cards.png`.
- Rodapé: conferido na captura da página de busca completa; mantém o olho central entre linhas e “Conhecimento. Estratégia. Vitória.”.
- Mobile: menu abre e fecha, CTA permanece tocável, grade usa duas colunas e o painel do deck deixa de competir horizontalmente com os resultados.

## Histórico de iterações P0/P1/P2

1. P1 — conteúdo animado invisível em certas capturas.
   - Correção: animações `Reveal` passaram a iniciar visíveis e animar progressivamente sem depender de uma interseção que podia não disparar.
   - Evidência posterior: `home-desktop-1440.png` e `home-mobile-390.png` exibem todo o conteúdo principal.
2. P1 — imagens de cartas falhavam no otimizador do Next.js com resposta 400 do upstream.
   - Correção: URLs oficiais do Scryfall passaram a ser renderizadas sem proxy de otimização.
   - Evidência posterior: `cards-desktop-1440.png` e `cards-mobile-390.png` mostram imagens reais carregadas.
3. P2 — hero alto demais escondia completamente o bloco “Construa seu deck” no primeiro viewport.
   - Correção: altura e espaçamento vertical do hero foram reduzidos.
   - Evidência posterior: `home-desktop-1440.png` revela a seção seguinte mantendo o protagonismo do hero.
4. P2 — grade desktop estava menos densa que a referência.
   - Correção: quinta coluna adicionada em telas extra grandes.
   - Evidência posterior: `cards-desktop-1440.png` aproxima a densidade da composição “Mesa Tática”.
5. P2 — playtest inicializava antes da hidratação e podia duplicar ou omitir cartas.
   - Correção: inicialização passou a aguardar o rascunho, usar um único embaralhamento e separar mão/biblioteca sem duplicação.
   - Evidência posterior: fluxo validado com mão inicial e campo funcional.

## Interações e console

- Testados no navegador integrado: navegação, menu mobile, pesquisa real, filtros responsivos, adição de carta ao rascunho, construtor e playtest.
- A compilação Turbopack no Windows apresentou queda isolada do subprocesso PostCSS; o preview foi reiniciado oficialmente com Webpack e renderizou corretamente. O build de produção também usa Webpack e passa.
- Não foram observados erros de aplicação nas páginas após a troca para Webpack.

## Pendências P3

- Uma futura rodada pode enriquecer o painel do deck com curva de mana e agrupamento por tipo quando houver dados suficientes.
- A arte da home pode receber uma variante específica para telas ultrawide, sem alterar o MVP atual.

final result: passed
