# Estratégia de testes, riscos e limitações

## Pirâmide de testes

- Unitários: normalização do Scryfall, composição de consulta, parsing/exportação e regras básicas de deck.
- Componentes: confirmações, filtros, formulários e estados de interface.
- E2E: jornada pública, pesquisa, adição ao rascunho, construtor, acessibilidade e regressão visual.
- Integração externa: validação manual em ambiente de preview com Supabase, Google OAuth, Upstash e Scryfall reais.

## Matriz de breakpoints

As capturas determinísticas devem cobrir 360, 768, 1024 e 1440 px. O Playwright mantém projetos desktop e mobile; snapshots adicionais podem ser incluídos conforme as páginas estabilizem.

## Riscos

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Limite/indisponibilidade do Scryfall | Busca degradada | cache, coalescência, Upstash e erros explícitos |
| Alteração do payload externo | Quebra visual | normalização e contratos internos |
| Configuração incorreta de RLS | Vazamento de decks | políticas deny-by-default e testes cruzados em staging |
| OAuth mal configurado | Login indisponível | magic link alternativo e callback único documentado |
| Regras de formatos evoluem | validação incompleta | validação marcada como básica e futura fonte oficial versionada |
| Direitos de terceiros | risco jurídico | produto gratuito, aviso não oficial e ativos institucionais próprios |

## Limitações atuais

- O modo local sem variáveis permite pesquisa e rascunho, mas não persiste na nuvem.
- A validação de formato não interpreta todas as exceções presentes no texto Oracle.
- Testes de RLS e OAuth exigem projeto Supabase de staging e duas identidades isoladas.
- A aprovação de produção permanece bloqueada até revisão jurídica dos ativos e validação acadêmica.

## Critérios de saída

- lint, tipos, testes e build sem falhas;
- nenhum segredo ou mídia legada no diff;
- nenhum erro crítico automatizado de acessibilidade;
- QA visual aprovada em desktop e mobile;
- push somente após autorização explícita.
