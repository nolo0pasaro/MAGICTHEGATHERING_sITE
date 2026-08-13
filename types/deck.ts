import type { CardSummary } from "@/types/card";

export type DeckVisibility = "private" | "unlisted";
export type DeckSection = "main" | "sideboard" | "commander" | "maybeboard";
export type DeckFormat = "standard" | "pioneer" | "modern" | "legacy" | "vintage" | "pauper" | "commander" | "brawl" | "other";

export interface DeckCard {
  id: string;
  deckId: string;
  scryfallId: string;
  oracleId: string | null;
  referenceName: string;
  quantity: number;
  section: DeckSection;
  card?: CardSummary;
}

export interface Deck {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  format: DeckFormat;
  visibility: DeckVisibility;
  shareSlug: string | null;
  createdAt: string;
  updatedAt: string;
  cards: DeckCard[];
}
