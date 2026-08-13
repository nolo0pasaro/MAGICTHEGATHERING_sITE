"use client";

import { Filter, Grid2X2, List, LoaderCircle, Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CardTile } from "@/components/cards/card-tile";
import { DeckDraftPanel } from "@/components/decks/deck-draft-panel";
import type { ManaColor, PaginatedCards } from "@/types/card";

const COLOR_OPTIONS: { value: ManaColor; label: string; className: string }[] = [
  { value: "W", label: "Branco", className: "bg-[#e8ddbd] text-black" },
  { value: "U", label: "Azul", className: "bg-[#3182ce] text-white" },
  { value: "B", label: "Preto", className: "bg-[#3e354b] text-white" },
  { value: "R", label: "Vermelho", className: "bg-[#c2413b] text-white" },
  { value: "G", label: "Verde", className: "bg-[#3d8a5b] text-white" },
  { value: "C", label: "Incolor", className: "bg-[#737681] text-white" },
];

export function CardSearchExperience() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [result, setResult] = useState<PaginatedCards | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [view, setView] = useState<"grid" | "compact">("grid");
  const [retryKey, setRetryKey] = useState(0);

  const colors = useMemo(
    () => (params.get("colors") ?? "").split(",").filter(Boolean) as ManaColor[],
    [params],
  );

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const current = params.get("q") ?? "";
      if (query.trim() === current) return;
      const next = new URLSearchParams(params.toString());
      if (query.trim()) next.set("q", query.trim());
      else next.delete("q");
      next.delete("page");
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    }, 420);
    return () => window.clearTimeout(timeout);
  }, [params, pathname, query, router]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const apiParams = new URLSearchParams(params.toString());
        const response = await fetch(`/api/cards/search?${apiParams.toString()}`, {
          signal: controller.signal,
        });
        const data = (await response.json()) as PaginatedCards | { message?: string };
        if (!response.ok)
          throw new Error("message" in data ? data.message : "Falha ao pesquisar cartas.");
        setResult(data as PaginatedCards);
      } catch (cause) {
        if ((cause as Error).name !== "AbortError")
          setError(cause instanceof Error ? cause.message : "Falha ao pesquisar cartas.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [params, retryKey]);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  function toggleColor(color: ManaColor) {
    const nextColors = colors.includes(color)
      ? colors.filter((item) => item !== color)
      : [...colors, color];
    updateParam("colors", nextColors.join(","));
  }

  function changePage(page: number) {
    const next = new URLSearchParams(params.toString());
    if (page > 1) next.set("page", String(page));
    else next.delete("page");
    router.push(`${pathname}?${next.toString()}`);
  }

  return (
    <div className="container-shell py-8">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="min-w-0">
          <section className="surface rounded-2xl p-3 sm:p-4" aria-label="Filtros de cartas">
            <div className="focus-within:border-brand-soft/50 flex min-h-14 items-center gap-3 rounded-xl border border-white/10 bg-[#0d0c14] px-4">
              <Search aria-hidden="true" className="text-muted shrink-0" />
              <label htmlFor="cards-search" className="sr-only">
                Buscar cartas
              </label>
              <input
                id="cards-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar cartas por nome, texto ou sintaxe do Scryfall"
                className="min-w-0 flex-1 bg-transparent text-base placeholder:text-[#70697c]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-muted p-2 hover:text-white"
                  aria-label="Limpar busca"
                >
                  <X aria-hidden="true" size={18} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((value) => !value)}
              className="button-secondary mt-3 w-full md:!hidden"
              aria-expanded={filtersOpen}
              aria-controls="advanced-filters"
            >
              <Filter aria-hidden="true" size={18} />
              Filtros
            </button>
            <div
              id="advanced-filters"
              className={`${filtersOpen ? "flex" : "hidden"} mt-3 flex-col gap-3 md:flex`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-muted mr-1 text-xs font-bold tracking-wider uppercase">
                  Cores
                </span>
                {COLOR_OPTIONS.map((color) => {
                  const active = colors.includes(color.value);
                  return (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => toggleColor(color.value)}
                      className={`flex h-11 w-11 items-center justify-center rounded-full border text-xs font-black transition-transform hover:scale-105 ${color.className} ${active ? "ring-brand-soft ring-offset-background border-white ring-2 ring-offset-2" : "border-transparent opacity-55"}`}
                      aria-pressed={active}
                      aria-label={color.label}
                    >
                      {color.value}
                    </button>
                  );
                })}
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <label className="text-muted grid gap-1 text-xs font-semibold">
                  Tipo
                  <select
                    value={params.get("type") ?? ""}
                    onChange={(event) => updateParam("type", event.target.value)}
                    className="min-h-11 rounded-lg border border-white/10 bg-[#0d0c14] px-3 text-sm text-white"
                  >
                    <option value="">Todos</option>
                    <option value="creature">Criatura</option>
                    <option value="instant">Mágica instantânea</option>
                    <option value="sorcery">Feitiço</option>
                    <option value="artifact">Artefato</option>
                    <option value="enchantment">Encantamento</option>
                    <option value="land">Terreno</option>
                  </select>
                </label>
                <label className="text-muted grid gap-1 text-xs font-semibold">
                  Formato
                  <select
                    value={params.get("format") ?? ""}
                    onChange={(event) => updateParam("format", event.target.value)}
                    className="min-h-11 rounded-lg border border-white/10 bg-[#0d0c14] px-3 text-sm text-white"
                  >
                    <option value="">Qualquer</option>
                    <option value="standard">Padrão</option>
                    <option value="pioneer">Pioneer</option>
                    <option value="modern">Modern</option>
                    <option value="pauper">Pauper</option>
                    <option value="commander">Commander</option>
                  </select>
                </label>
                <label className="text-muted grid gap-1 text-xs font-semibold">
                  Ordenar
                  <select
                    value={params.get("order") ?? "name"}
                    onChange={(event) => updateParam("order", event.target.value)}
                    className="min-h-11 rounded-lg border border-white/10 bg-[#0d0c14] px-3 text-sm text-white"
                  >
                    <option value="name">Nome</option>
                    <option value="released">Lançamento</option>
                    <option value="rarity">Raridade</option>
                    <option value="color">Cor</option>
                    <option value="cmc">Custo de mana</option>
                    <option value="usd">Preço</option>
                  </select>
                </label>
              </div>
            </div>
          </section>

          <div className="mt-4 flex min-h-14 flex-wrap items-center justify-between gap-3 border-y border-white/10 px-2">
            <p className="text-muted text-sm" aria-live="polite">
              {loading
                ? "Consultando o grimório…"
                : error
                  ? "Não foi possível concluir a busca"
                  : `${result?.total.toLocaleString("pt-BR") ?? 0} cartas encontradas`}
            </p>
            <div className="flex items-center gap-2">
              <SlidersHorizontal aria-hidden="true" size={16} className="text-muted" />
              <button
                type="button"
                onClick={() => setView("grid")}
                className={`flex h-11 w-11 items-center justify-center rounded-lg ${view === "grid" ? "bg-brand/20 text-brand-soft" : "text-muted"}`}
                aria-label="Visualização em grade"
                aria-pressed={view === "grid"}
              >
                <Grid2X2 aria-hidden="true" size={18} />
              </button>
              <button
                type="button"
                onClick={() => setView("compact")}
                className={`flex h-11 w-11 items-center justify-center rounded-lg ${view === "compact" ? "bg-brand/20 text-brand-soft" : "text-muted"}`}
                aria-label="Visualização compacta"
                aria-pressed={view === "compact"}
              >
                <List aria-hidden="true" size={18} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[440px] items-center justify-center">
              <LoaderCircle aria-hidden="true" className="text-brand-soft animate-spin" size={36} />
              <span className="sr-only">Carregando cartas</span>
            </div>
          ) : error ? (
            <div className="surface my-8 rounded-2xl p-10 text-center" role="alert">
              <h2 className="text-xl font-bold">A busca encontrou uma barreira</h2>
              <p className="text-muted mx-auto mt-3 max-w-lg">{error}</p>
              <button
                type="button"
                onClick={() => setRetryKey((value) => value + 1)}
                className="button-secondary mt-6"
              >
                Tentar novamente
              </button>
            </div>
          ) : !result?.items.length ? (
            <div className="surface my-8 rounded-2xl p-10 text-center">
              <h2 className="text-xl font-bold">Nenhuma carta encontrada</h2>
              <p className="text-muted mt-3">Remova um filtro ou tente um nome mais amplo.</p>
            </div>
          ) : (
            <div
              className={`mt-5 grid gap-3 ${view === "compact" ? "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"}`}
            >
              {result.items.map((card, index) => (
                <CardTile key={card.id} card={card} priority={index < 4} />
              ))}
            </div>
          )}

          {result && !loading && (
            <nav
              className="mt-8 flex items-center justify-center gap-3"
              aria-label="Paginação das cartas"
            >
              <button
                type="button"
                className="button-secondary"
                disabled={result.page <= 1}
                onClick={() => changePage(result.page - 1)}
              >
                Anterior
              </button>
              <span className="text-muted min-w-20 text-center text-sm">Página {result.page}</span>
              <button
                type="button"
                className="button-secondary"
                disabled={!result.hasMore}
                onClick={() => changePage(result.page + 1)}
              >
                Próxima
              </button>
            </nav>
          )}
        </div>
        <DeckDraftPanel />
      </div>
    </div>
  );
}
