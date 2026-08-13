import { notFound, redirect } from "next/navigation";
import {
  DeckBuilderExperience,
  type EditableDeck,
} from "@/components/decks/deck-builder-experience";
import type { DraftCard } from "@/components/decks/deck-draft-provider";
import { getCardsByIds } from "@/lib/scryfall/client";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { CardSummary } from "@/types/card";
import type { DeckSection, DeckVisibility } from "@/types/deck";

export const metadata = { title: "Editar deck" };

interface EditDeckPageProps {
  params: Promise<{ id: string }>;
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

async function loadCards(ids: string[]) {
  const uniqueIds = [...new Set(ids)];
  const batches = Array.from({ length: Math.ceil(uniqueIds.length / 75) }, (_, index) =>
    uniqueIds.slice(index * 75, (index + 1) * 75),
  );
  try {
    const results = await Promise.all(batches.map((batch) => getCardsByIds(batch)));
    return new Map<string, CardSummary>(
      results.flatMap((result) => result.items).map((card) => [card.id, card]),
    );
  } catch {
    return new Map<string, CardSummary>();
  }
}

export default async function EditDeckPage({ params }: EditDeckPageProps) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = await getSupabaseServerClient();
  if (!supabase) redirect("/login?retorno=/decks");

  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect(`/login?retorno=${encodeURIComponent(`/decks/${id}/editar`)}`);

  const { data: deck } = await supabase
    .from("decks")
    .select(
      "id, name, description, format, visibility, share_slug, deck_cards(scryfall_id, oracle_id, reference_name, quantity, section)",
    )
    .eq("id", id)
    .eq("owner_id", userId)
    .maybeSingle();

  if (!deck) notFound();

  const cardsById = await loadCards(deck.deck_cards.map((item) => item.scryfall_id));
  const cards: DraftCard[] = deck.deck_cards.map((item) => {
    const liveCard = cardsById.get(item.scryfall_id);
    const fallback: CardSummary = {
      id: item.scryfall_id,
      oracleId: item.oracle_id,
      name: item.reference_name,
      printedName: null,
      manaCost: "",
      typeLine: "Carta não disponível no Scryfall",
      colors: [],
      colorIdentity: [],
      setCode: "",
      setName: "",
      collectorNumber: "",
      releasedAt: "",
      language: "en",
      image: null,
      cardFaces: [],
    };
    return {
      card: liveCard ?? fallback,
      quantity: item.quantity,
      section: item.section as DeckSection,
    };
  });

  const initialDeck: EditableDeck = {
    id: deck.id,
    name: deck.name,
    description: deck.description,
    format: deck.format,
    visibility: deck.visibility as DeckVisibility,
    shareSlug: deck.share_slug,
    cards,
  };

  return <DeckBuilderExperience initialDeck={initialDeck} />;
}
