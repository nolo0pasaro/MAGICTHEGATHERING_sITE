export type ManaColor = "W" | "U" | "B" | "R" | "G" | "C";

export interface CardImageSet {
  small: string | null;
  normal: string | null;
  large: string | null;
  artCrop: string | null;
}

export interface CardFace {
  name: string;
  printedName: string | null;
  manaCost: string;
  typeLine: string;
  printedTypeLine: string | null;
  oracleText: string;
  printedText: string | null;
  images: CardImageSet;
}

export interface CardSummary {
  id: string;
  oracleId: string | null;
  name: string;
  printedName: string | null;
  manaCost: string;
  typeLine: string;
  colors: ManaColor[];
  colorIdentity: ManaColor[];
  setCode: string;
  setName: string;
  collectorNumber: string;
  releasedAt: string;
  language: string;
  image: string | null;
  cardFaces: CardFace[];
}

export interface CardLegality {
  format: string;
  status: "legal" | "not_legal" | "restricted" | "banned";
}

export interface CardDetails extends CardSummary {
  oracleText: string;
  printedText: string | null;
  printedTypeLine: string | null;
  rarity: string;
  artist: string | null;
  prices: { usd: string | null; eur: string | null; tix: string | null };
  legalities: CardLegality[];
  scryfallUri: string;
  relatedPrintsUri: string | null;
}

export interface PaginatedCards {
  items: CardSummary[];
  page: number;
  hasMore: boolean;
  total: number;
  nextPage: number | null;
}

export interface CardSearchParams {
  q: string;
  page: number;
  colors: ManaColor[];
  type: string;
  format: string;
  order: "name" | "released" | "rarity" | "color" | "usd" | "cmc";
  direction: "auto" | "asc" | "desc";
}
