import type { CardDetails, CardFace, CardImageSet, CardSummary, ManaColor } from "@/types/card";

interface ScryfallImages {
  small?: string;
  normal?: string;
  large?: string;
  art_crop?: string;
}

interface ScryfallFace {
  name: string;
  printed_name?: string;
  mana_cost?: string;
  type_line?: string;
  printed_type_line?: string;
  oracle_text?: string;
  printed_text?: string;
  image_uris?: ScryfallImages;
}

export interface ScryfallCard {
  id: string;
  oracle_id?: string;
  name: string;
  printed_name?: string;
  mana_cost?: string;
  type_line?: string;
  printed_type_line?: string;
  oracle_text?: string;
  printed_text?: string;
  colors?: string[];
  color_identity?: string[];
  set: string;
  set_name: string;
  collector_number: string;
  released_at: string;
  lang: string;
  image_uris?: ScryfallImages;
  card_faces?: ScryfallFace[];
  rarity?: string;
  artist?: string;
  prices?: { usd?: string | null; eur?: string | null; tix?: string | null };
  legalities?: Record<string, CardDetails["legalities"][number]["status"]>;
  scryfall_uri?: string;
  prints_search_uri?: string;
}

function normalizeImages(images?: ScryfallImages): CardImageSet {
  return {
    small: images?.small ?? null,
    normal: images?.normal ?? null,
    large: images?.large ?? null,
    artCrop: images?.art_crop ?? null,
  };
}

function normalizeFace(face: ScryfallFace): CardFace {
  return {
    name: face.name,
    printedName: face.printed_name ?? null,
    manaCost: face.mana_cost ?? "",
    typeLine: face.type_line ?? "",
    printedTypeLine: face.printed_type_line ?? null,
    oracleText: face.oracle_text ?? "",
    printedText: face.printed_text ?? null,
    images: normalizeImages(face.image_uris),
  };
}

export function normalizeCardSummary(card: ScryfallCard): CardSummary {
  const faces = card.card_faces?.map(normalizeFace) ?? [];
  const firstFaceImage = faces.find((face) => face.images.normal)?.images.normal ?? null;

  return {
    id: card.id,
    oracleId: card.oracle_id ?? null,
    name: card.name,
    printedName: card.printed_name ?? null,
    manaCost:
      card.mana_cost ??
      faces
        .map((face) => face.manaCost)
        .filter(Boolean)
        .join(" // "),
    typeLine:
      card.type_line ??
      faces
        .map((face) => face.typeLine)
        .filter(Boolean)
        .join(" // "),
    colors: (card.colors ?? []) as ManaColor[],
    colorIdentity: (card.color_identity ?? []) as ManaColor[],
    setCode: card.set.toUpperCase(),
    setName: card.set_name,
    collectorNumber: card.collector_number,
    releasedAt: card.released_at,
    language: card.lang,
    image: normalizeImages(card.image_uris).normal ?? firstFaceImage,
    cardFaces: faces,
  };
}

export function normalizeCardDetails(card: ScryfallCard): CardDetails {
  return {
    ...normalizeCardSummary(card),
    oracleText:
      card.oracle_text ??
      card.card_faces
        ?.map((face) => face.oracle_text)
        .filter(Boolean)
        .join("\n\n") ??
      "",
    printedText: card.printed_text ?? null,
    printedTypeLine: card.printed_type_line ?? null,
    rarity: card.rarity ?? "unknown",
    artist: card.artist ?? null,
    prices: {
      usd: card.prices?.usd ?? null,
      eur: card.prices?.eur ?? null,
      tix: card.prices?.tix ?? null,
    },
    legalities: Object.entries(card.legalities ?? {}).map(([format, status]) => ({
      format,
      status,
    })),
    scryfallUri: card.scryfall_uri ?? "https://scryfall.com",
    relatedPrintsUri: card.prints_search_uri ?? null,
  };
}
