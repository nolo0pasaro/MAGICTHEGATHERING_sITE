"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useDeckDraft } from "@/components/decks/deck-draft-provider";
import type { CardSummary } from "@/types/card";

export function CardTile({ card, priority = false }: { card: CardSummary; priority?: boolean }) {
  const { add } = useDeckDraft();
  const displayName = card.printedName ?? card.name;

  return (
    <article className="group hover:border-brand-soft/40 overflow-hidden rounded-2xl border border-white/10 bg-[#11101a] transition-transform hover:-translate-y-1">
      <Link
        href={`/cartas/${card.id}`}
        className="block"
        aria-label={`Ver detalhes de ${displayName}`}
      >
        <div className="bg-surface-raised relative aspect-[488/680] overflow-hidden">
          {card.image ? (
            <Image
              src={card.image}
              unoptimized
              loading={priority ? "eager" : undefined}
              alt={`Carta ${displayName}`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1200px) 25vw, 220px"
              className="object-cover"
            />
          ) : (
            <div className="text-muted flex h-full items-center justify-center p-6 text-center text-sm">
              Imagem não disponível
            </div>
          )}
        </div>
      </Link>
      <div className="flex items-start gap-2 p-3">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-bold" title={displayName}>
            {displayName}
          </h2>
          <p className="text-muted mt-1 truncate text-xs">{card.typeLine}</p>
        </div>
        <button
          type="button"
          onClick={() => add(card)}
          className="border-brand-soft/20 bg-brand/10 text-brand-soft hover:bg-brand/20 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
          aria-label={`Adicionar ${displayName} ao deck em construção`}
        >
          <Plus aria-hidden="true" size={19} />
        </button>
      </div>
    </article>
  );
}
