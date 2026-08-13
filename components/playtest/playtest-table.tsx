"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { RotateCcw, Shuffle, Undo2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDeckDraft } from "@/components/decks/deck-draft-provider";
import type { CardSummary } from "@/types/card";

interface PlayCard {
  instanceId: string;
  card: CardSummary;
  tapped: boolean;
}

function shuffle<T>(items: T[]) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other]!, copy[index]!];
  }
  return copy;
}

export function PlaytestTable() {
  const reduced = useReducedMotion();
  const { cards, hydrated } = useDeckDraft();
  const source = useMemo(
    () =>
      cards
        .filter((item) => item.section === "main" || item.section === "commander")
        .flatMap((item) =>
          Array.from({ length: item.quantity }, (_, index) => ({
            instanceId: `${item.section}-${item.card.id}-${index}`,
            card: item.card,
            tapped: false,
          })),
        ),
    [cards],
  );
  const [library, setLibrary] = useState<PlayCard[]>([]);
  const [hand, setHand] = useState<PlayCard[]>([]);
  const [battlefield, setBattlefield] = useState<PlayCard[]>([]);
  const [graveyard, setGraveyard] = useState<PlayCard[]>([]);
  const [mulligans, setMulligans] = useState(0);

  const initialize = useCallback(
    (mulliganCount = 0) => {
      const shuffled = shuffle(source);
      const handSize = Math.max(1, 7 - mulliganCount);
      setHand(shuffled.slice(0, handSize));
      setLibrary(shuffled.slice(handSize));
      setBattlefield([]);
      setGraveyard([]);
      setMulligans(mulliganCount);
    },
    [source],
  );

  useEffect(() => {
    queueMicrotask(() => initialize(0));
  }, [initialize]);

  function draw() {
    const top = library[0];
    if (!top) return;
    setLibrary((current) => current.slice(1));
    setHand((current) => [...current, top]);
  }
  function play(instanceId: string) {
    const selected = hand.find((item) => item.instanceId === instanceId);
    if (!selected) return;
    setHand((current) => current.filter((item) => item.instanceId !== instanceId));
    setBattlefield((current) => [...current, selected]);
  }
  function discard(instanceId: string) {
    const selected = battlefield.find((item) => item.instanceId === instanceId);
    if (!selected) return;
    setBattlefield((current) => current.filter((item) => item.instanceId !== instanceId));
    setGraveyard((current) => [...current, { ...selected, tapped: false }]);
  }
  function toggleTap(instanceId: string) {
    setBattlefield((current) =>
      current.map((item) =>
        item.instanceId === instanceId ? { ...item, tapped: !item.tapped } : item,
      ),
    );
  }

  if (!hydrated)
    return (
      <div className="container-shell py-24 text-center" role="status">
        <p className="eyebrow">Playtest</p>
        <h1 className="display-title mt-4 text-6xl">Preparando a mesa…</h1>
      </div>
    );

  if (!source.length)
    return (
      <div className="container-shell py-24 text-center">
        <p className="eyebrow">Playtest</p>
        <h1 className="display-title mt-4 text-6xl">Prepare um deck primeiro.</h1>
        <p className="text-muted mt-4">Adicione cartas ao rascunho e volte para testar a mão.</p>
        <Link href="/cartas" className="button-primary mt-8">
          Pesquisar cartas
        </Link>
      </div>
    );

  return (
    <div className="container-shell py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Mesa de teste</p>
          <h1 className="display-title mt-2 text-5xl">Playtest do rascunho</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => initialize(mulligans + 1)}
            className="button-secondary"
          >
            <Undo2 aria-hidden="true" size={17} />
            Mulligan ({mulligans})
          </button>
          <button type="button" onClick={() => initialize(0)} className="button-ghost">
            <RotateCcw aria-hidden="true" size={17} />
            Reiniciar
          </button>
        </div>
      </div>

      <section
        className="surface mt-6 min-h-[450px] rounded-3xl p-4 sm:p-6"
        aria-labelledby="battlefield-title"
      >
        <div className="flex items-center justify-between">
          <h2 id="battlefield-title" className="font-bold">
            Campo de batalha
          </h2>
          <p className="text-muted text-xs">Toque para virar · arraste da mão para jogar</p>
        </div>
        <div className="mt-4 grid min-h-[340px] grid-cols-3 content-start gap-3 rounded-2xl border border-dashed border-white/10 p-3 sm:grid-cols-5 lg:grid-cols-7">
          {battlefield.map((item) => (
            <motion.button
              key={item.instanceId}
              type="button"
              layout={!reduced}
              onClick={() => toggleTap(item.instanceId)}
              onDoubleClick={() => discard(item.instanceId)}
              className="bg-surface-raised relative aspect-[488/680] overflow-hidden rounded-lg shadow-xl transition-transform"
              style={{ rotate: item.tapped ? 90 : 0 }}
              aria-label={`${item.card.name}${item.tapped ? ", virada" : ", desvirada"}. Toque para alternar; clique duplo para o cemitério.`}
            >
              {item.card.image ? (
                <Image
                  unoptimized
                  src={item.card.image}
                  alt=""
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              ) : (
                <span className="p-2 text-xs">{item.card.name}</span>
              )}
            </motion.button>
          ))}
        </div>
      </section>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_220px]">
        <section className="surface rounded-2xl p-4" aria-labelledby="hand-title">
          <div className="flex items-center justify-between">
            <h2 id="hand-title" className="font-bold">
              Mão ({hand.length})
            </h2>
            <button
              type="button"
              onClick={draw}
              disabled={!library.length}
              className="button-primary"
            >
              <Shuffle aria-hidden="true" size={17} />
              Comprar ({library.length})
            </button>
          </div>
          <div className="mt-4 flex min-h-52 gap-2 overflow-x-auto pb-3">
            {hand.map((item) => (
              <motion.button
                key={item.instanceId}
                type="button"
                drag={reduced ? false : true}
                dragSnapToOrigin
                dragElastic={0.25}
                onDragEnd={(_, info) => {
                  if (info.offset.y < -70) play(item.instanceId);
                }}
                onClick={() => play(item.instanceId)}
                className="bg-surface-raised relative aspect-[488/680] h-52 shrink-0 overflow-hidden rounded-xl border border-white/10"
                aria-label={`Jogar ${item.card.name}`}
              >
                {item.card.image ? (
                  <Image
                    unoptimized
                    src={item.card.image}
                    alt={`Carta ${item.card.name}`}
                    fill
                    sizes="150px"
                    className="object-cover"
                  />
                ) : (
                  <span className="p-2 text-xs">{item.card.name}</span>
                )}
              </motion.button>
            ))}
          </div>
        </section>
        <section className="surface rounded-2xl p-4">
          <h2 className="font-bold">Cemitério ({graveyard.length})</h2>
          <div className="mt-4 space-y-2">
            {graveyard
              .slice(-6)
              .reverse()
              .map((item) => (
                <button
                  key={item.instanceId}
                  type="button"
                  onClick={() => {
                    setGraveyard((current) =>
                      current.filter((card) => card.instanceId !== item.instanceId),
                    );
                    setHand((current) => [...current, item]);
                  }}
                  className="block w-full truncate rounded-lg bg-white/5 px-3 py-2 text-left text-xs hover:bg-white/10"
                  title="Devolver para a mão"
                >
                  {item.card.name}
                </button>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}
