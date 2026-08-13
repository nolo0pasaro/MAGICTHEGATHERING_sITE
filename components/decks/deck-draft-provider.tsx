"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CardSummary } from "@/types/card";
import type { DeckSection } from "@/types/deck";

export interface DraftCard {
  card: CardSummary;
  quantity: number;
  section: DeckSection;
}

interface DeckDraftContextValue {
  name: string;
  setName: (name: string) => void;
  cards: DraftCard[];
  hydrated: boolean;
  total: number;
  add: (card: CardSummary) => void;
  decrement: (id: string) => void;
  remove: (id: string) => void;
  setSection: (id: string, section: DeckSection) => void;
  replaceCards: (cards: DraftCard[]) => void;
  reset: () => void;
}

const STORAGE_KEY = "surveiltap:draft:v1";
const DeckDraftContext = createContext<DeckDraftContextValue | null>(null);

export function DeckDraftProvider({ children }: { children: React.ReactNode }) {
  const [name, setName] = useState("Meu novo deck");
  const [cards, setCards] = useState<DraftCard[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as { name?: string; cards?: DraftCard[] };
          if (parsed.name) setName(parsed.name);
          if (Array.isArray(parsed.cards)) setCards(parsed.cards);
        }
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ name, cards }));
  }, [cards, hydrated, name]);

  const add = useCallback((card: CardSummary) => {
    setCards((current) => {
      const found = current.find((item) => item.card.id === card.id);
      return found
        ? current.map((item) =>
            item.card.id === card.id
              ? { ...item, quantity: Math.min(99, item.quantity + 1) }
              : item,
          )
        : [...current, { card, quantity: 1, section: "main" }];
    });
  }, []);

  const decrement = useCallback((id: string) => {
    setCards((current) =>
      current.flatMap((item) =>
        item.card.id === id
          ? item.quantity > 1
            ? [{ ...item, quantity: item.quantity - 1 }]
            : []
          : [item],
      ),
    );
  }, []);

  const remove = useCallback(
    (id: string) => setCards((current) => current.filter((item) => item.card.id !== id)),
    [],
  );
  const setSection = useCallback(
    (id: string, section: DeckSection) =>
      setCards((current) =>
        current.map((item) => (item.card.id === id ? { ...item, section } : item)),
      ),
    [],
  );
  const replaceCards = useCallback((nextCards: DraftCard[]) => setCards(nextCards), []);
  const reset = useCallback(() => {
    setName("Meu novo deck");
    setCards([]);
  }, []);
  const total = useMemo(() => cards.reduce((sum, item) => sum + item.quantity, 0), [cards]);
  const value = useMemo(
    () => ({
      name,
      setName,
      cards,
      hydrated,
      total,
      add,
      decrement,
      remove,
      setSection,
      replaceCards,
      reset,
    }),
    [add, cards, decrement, hydrated, name, remove, replaceCards, reset, setSection, total],
  );

  return <DeckDraftContext.Provider value={value}>{children}</DeckDraftContext.Provider>;
}

export function useDeckDraft() {
  const context = useContext(DeckDraftContext);
  if (!context) throw new Error("useDeckDraft precisa estar dentro de DeckDraftProvider.");
  return context;
}
