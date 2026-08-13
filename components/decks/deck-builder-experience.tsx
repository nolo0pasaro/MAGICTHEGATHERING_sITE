"use client";

import { Download, FileUp, Minus, Plus, Save, Trash2, WandSparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { saveDeck } from "@/app/decks/actions";
import { useDeckDraft, type DraftCard } from "@/components/decks/deck-draft-provider";
import { exportDecklist, parseDecklist, validateDeck } from "@/lib/decks/decklist";
import type { CardSummary } from "@/types/card";
import type { DeckSection, DeckVisibility } from "@/types/deck";

const sections: { value: DeckSection; label: string }[] = [
  { value: "main", label: "Principal" },
  { value: "sideboard", label: "Sideboard" },
  { value: "commander", label: "Comandante" },
  { value: "maybeboard", label: "Maybeboard" },
];

export interface EditableDeck {
  id: string;
  name: string;
  description: string;
  format: string;
  visibility: DeckVisibility;
  shareSlug: string | null;
  cards: DraftCard[];
}

export function DeckBuilderExperience({ initialDeck }: { initialDeck?: EditableDeck }) {
  const router = useRouter();
  const { name, setName, cards, total, add, decrement, remove, setSection, replaceCards } =
    useDeckDraft();
  const [description, setDescription] = useState(initialDeck?.description ?? "");
  const [format, setFormat] = useState(initialDeck?.format ?? "standard");
  const [visibility, setVisibility] = useState<DeckVisibility>(
    initialDeck?.visibility ?? "private",
  );
  const [importText, setImportText] = useState("");
  const [status, setStatus] = useState("");
  const [pending, startTransition] = useTransition();
  const issues = useMemo(() => validateDeck(cards, format), [cards, format]);

  useEffect(() => {
    if (!initialDeck) return;
    queueMicrotask(() => {
      setName(initialDeck.name);
      replaceCards(initialDeck.cards);
    });
  }, [initialDeck, replaceCards, setName]);

  async function importList() {
    const entries = parseDecklist(importText);
    if (!entries.length) {
      setStatus("Nenhuma linha válida foi encontrada. Use o formato: 4 Nome da carta.");
      return;
    }

    setStatus("Identificando cartas…");
    const response = await fetch("/api/cards/collection", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ names: entries.map((entry) => entry.name) }),
    });
    const data = (await response.json()) as {
      items?: CardSummary[];
      missing?: string[];
      message?: string;
    };
    if (!response.ok || !data.items) {
      setStatus(data.message ?? "Falha ao importar a lista.");
      return;
    }

    const byName = new Map(data.items.map((card) => [card.name.toLocaleLowerCase("pt-BR"), card]));
    const imported: DraftCard[] = [];
    for (const entry of entries) {
      const card =
        byName.get(entry.name.toLocaleLowerCase("pt-BR")) ??
        data.items.find(
          (item) =>
            (item.printedName ?? "").localeCompare(entry.name, "pt-BR", {
              sensitivity: "base",
            }) === 0,
        );
      if (card) imported.push({ card, quantity: entry.quantity, section: entry.section });
    }
    replaceCards(imported);
    setStatus(
      data.missing?.length
        ? `Importado com pendências: ${data.missing.join(", ")}.`
        : `${imported.length} cartas diferentes importadas.`,
    );
  }

  function download() {
    const blob = new Blob([exportDecklist(cards)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${
      name
        .trim()
        .replace(/[^a-z0-9]+/gi, "-")
        .toLowerCase() || "deck"
    }.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function persist() {
    startTransition(async () => {
      const result = await saveDeck({
        id: initialDeck?.id,
        name,
        description,
        format,
        visibility,
        cards: cards.map((item) => ({
          scryfallId: item.card.id,
          oracleId: item.card.oracleId,
          referenceName: item.card.name,
          quantity: item.quantity,
          section: item.section,
        })),
      });
      setStatus(result.message);
      if (result.ok) router.push(`/decks?salvo=${result.id}`);
    });
  }

  return (
    <div className="container-shell py-10">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section>
          <p className="eyebrow">Construtor</p>
          <h1 className="display-title mt-3 text-5xl sm:text-6xl">
            {initialDeck ? "Refine sua estratégia." : "Transforme a ideia em lista."}
          </h1>

          <div className="surface mt-8 rounded-2xl p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-bold">
                Nome
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={80}
                  className="min-h-12 rounded-xl border border-white/10 bg-[#0d0c14] px-4"
                />
              </label>
              <label className="grid gap-2 text-sm font-bold">
                Formato
                <select
                  value={format}
                  onChange={(event) => setFormat(event.target.value)}
                  className="min-h-12 rounded-xl border border-white/10 bg-[#0d0c14] px-4"
                >
                  <option value="standard">Padrão</option>
                  <option value="pioneer">Pioneer</option>
                  <option value="modern">Modern</option>
                  <option value="pauper">Pauper</option>
                  <option value="commander">Commander</option>
                </select>
              </label>
            </div>
            <label className="mt-4 grid gap-2 text-sm font-bold">
              Descrição
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={1000}
                rows={3}
                className="rounded-xl border border-white/10 bg-[#0d0c14] p-4"
              />
            </label>
          </div>

          <div className="surface mt-5 overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5">
              <div>
                <h2 className="text-lg font-bold">Lista atual</h2>
                <p className="text-muted mt-1 text-sm">
                  {total} cartas · {cards.length} nomes diferentes
                </p>
              </div>
              <Link href="/cartas" className="button-secondary">
                <Plus aria-hidden="true" size={18} />
                Adicionar cartas
              </Link>
            </div>

            {cards.length === 0 ? (
              <div className="p-12 text-center">
                <WandSparkles aria-hidden="true" className="text-brand-soft mx-auto" />
                <h3 className="mt-4 font-bold">Comece pela pesquisa ou importe uma lista</h3>
                <p className="text-muted mt-2 text-sm">
                  Seu rascunho é preservado neste navegador.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-white/5">
                {cards.map((item) => (
                  <li
                    key={item.card.id}
                    className="grid min-h-16 items-center gap-2 px-4 py-2 sm:grid-cols-[48px_minmax(0,1fr)_150px_132px]"
                  >
                    <span className="text-brand-soft text-center font-bold">{item.quantity}×</span>
                    <span className="min-w-0 truncate text-sm font-semibold">
                      {item.card.printedName ?? item.card.name}
                    </span>
                    <select
                      value={item.section}
                      onChange={(event) =>
                        setSection(item.card.id, event.target.value as DeckSection)
                      }
                      aria-label={`Seção de ${item.card.name}`}
                      className="min-h-10 rounded-lg border border-white/10 bg-[#0d0c14] px-2 text-xs"
                    >
                      {sections.map((section) => (
                        <option key={section.value} value={section.value}>
                          {section.label}
                        </option>
                      ))}
                    </select>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => decrement(item.card.id)}
                        className="text-muted p-3 hover:text-white"
                        aria-label={`Diminuir quantidade de ${item.card.name}`}
                      >
                        <Minus aria-hidden="true" size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => add(item.card)}
                        className="text-muted p-3 hover:text-white"
                        aria-label={`Aumentar quantidade de ${item.card.name}`}
                      >
                        <Plus aria-hidden="true" size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(item.card.id)}
                        className="text-muted hover:text-danger p-3"
                        aria-label={`Remover ${item.card.name}`}
                      >
                        <Trash2 aria-hidden="true" size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <aside className="space-y-5 xl:sticky xl:top-24 xl:self-start">
          <section className="surface rounded-2xl p-5">
            <h2 className="font-bold">Validação básica</h2>
            {issues.length ? (
              <ul className="text-editorial mt-3 space-y-2 text-sm leading-6">
                {issues.map((issue) => (
                  <li key={issue}>• {issue}</li>
                ))}
              </ul>
            ) : (
              <p className="text-success mt-3 text-sm">
                A estrutura básica está coerente com o formato.
              </p>
            )}
            <p className="text-muted mt-4 text-xs leading-5">
              A validação não substitui as regras oficiais nem cobre exceções textuais de todas as
              cartas.
            </p>
          </section>

          <section className="surface rounded-2xl p-5">
            <h2 className="font-bold">Importar decklist</h2>
            <textarea
              value={importText}
              onChange={(event) => setImportText(event.target.value)}
              rows={8}
              placeholder={"Deck:\n4 Lightning Bolt\n\nSideboard:\n2 Negate"}
              className="mt-3 w-full rounded-xl border border-white/10 bg-[#0d0c14] p-3 text-sm"
            />
            <button type="button" onClick={importList} className="button-secondary mt-3 w-full">
              <FileUp aria-hidden="true" size={18} />
              Importar .txt
            </button>
            <button
              type="button"
              onClick={download}
              disabled={!cards.length}
              className="button-ghost mt-2 w-full"
            >
              <Download aria-hidden="true" size={18} />
              Exportar .txt
            </button>
          </section>

          <section className="surface rounded-2xl p-5">
            <label className="grid gap-2 text-sm font-bold">
              Visibilidade
              <select
                value={visibility}
                onChange={(event) => setVisibility(event.target.value as DeckVisibility)}
                className="min-h-11 rounded-lg border border-white/10 bg-[#0d0c14] px-3"
              >
                <option value="private">Privado</option>
                <option value="unlisted">Não listado — acesso por link</option>
              </select>
            </label>
            {initialDeck?.shareSlug && visibility === "unlisted" && (
              <Link
                href={`/compartilhar/${initialDeck.shareSlug}`}
                className="text-brand-soft mt-3 block truncate text-sm hover:text-white"
              >
                Abrir link compartilhado
              </Link>
            )}
            <button
              type="button"
              onClick={persist}
              disabled={pending || !cards.length}
              className="button-primary mt-4 w-full"
            >
              <Save aria-hidden="true" size={18} />
              {pending ? "Salvando…" : initialDeck ? "Salvar alterações" : "Salvar deck"}
            </button>
            <Link href="/playtest/rascunho" className="button-secondary mt-3 w-full">
              Testar mão
            </Link>
            {status && (
              <p className="text-muted mt-3 text-sm leading-6" role="status">
                {status}
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
