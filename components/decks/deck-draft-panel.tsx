"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useDeckDraft } from "@/components/decks/deck-draft-provider";

export function DeckDraftPanel() {
  const { name, setName, cards, total, add, decrement, remove } = useDeckDraft();

  return (
    <aside
      className="surface rounded-2xl lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-auto"
      aria-label="Deck em construção"
    >
      <div className="border-b border-white/10 p-5">
        <label
          htmlFor="draft-name"
          className="text-muted text-xs font-bold tracking-wider uppercase"
        >
          Deck em construção
        </label>
        <input
          id="draft-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={80}
          className="focus:border-brand-soft mt-2 w-full border-b border-white/10 bg-transparent pb-2 text-lg font-bold"
        />
        <div className="text-muted mt-3 flex items-center justify-between text-sm">
          <span>Padrão</span>
          <span>{total}/60 cartas</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
          <div
            className="bg-brand h-full transition-[width]"
            style={{ width: `${Math.min(100, (total / 60) * 100)}%` }}
          />
        </div>
      </div>

      <div className="min-h-64 p-3">
        {cards.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 p-6 text-center">
            <p className="font-bold">Seu deck começa aqui</p>
            <p className="text-muted mt-2 text-sm leading-6">
              Use o botão + nas cartas para criar uma lista enquanto pesquisa.
            </p>
          </div>
        ) : (
          <ul className="space-y-1">
            {cards.map((item) => (
              <li
                key={item.card.id}
                className="flex min-h-11 items-center gap-2 rounded-lg bg-white/[0.035] px-2"
              >
                <span className="text-brand-soft w-7 text-center text-sm font-bold">
                  {item.quantity}×
                </span>
                <span className="min-w-0 flex-1 truncate text-sm">
                  {item.card.printedName ?? item.card.name}
                </span>
                <button
                  type="button"
                  onClick={() => decrement(item.card.id)}
                  className="text-muted p-2 hover:text-white"
                  aria-label={`Remover uma cópia de ${item.card.name}`}
                >
                  <Minus aria-hidden="true" size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => add(item.card)}
                  className="text-muted p-2 hover:text-white"
                  aria-label={`Adicionar uma cópia de ${item.card.name}`}
                >
                  <Plus aria-hidden="true" size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => remove(item.card.id)}
                  className="text-muted hover:text-danger p-2"
                  aria-label={`Remover ${item.card.name} do deck`}
                >
                  <Trash2 aria-hidden="true" size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="sticky bottom-0 border-t border-white/10 bg-[#12101c] p-4">
        <Link href="/decks/novo" className="button-primary w-full">
          Continuar no construtor
        </Link>
      </div>
    </aside>
  );
}
