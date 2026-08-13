"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const cardSchema = z.object({
  scryfallId: z.string().uuid(),
  oracleId: z.string().uuid().nullable(),
  referenceName: z.string().trim().min(1).max(180),
  quantity: z.number().int().min(1).max(99),
  section: z.enum(["main", "sideboard", "commander", "maybeboard"]),
});

const deckSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(1000),
  format: z.string().trim().min(1).max(32),
  visibility: z.enum(["private", "unlisted"]),
  cards: z.array(cardSchema).max(500),
});

export async function saveDeck(input: unknown) {
  const parsed = deckSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false as const, message: "Revise o nome, o formato e as cartas do deck." };
  const supabase = await getSupabaseServerClient();
  if (!supabase)
    return { ok: false as const, message: "Configure o Supabase para salvar o deck na nuvem." };
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return { ok: false as const, message: "Entre na sua conta para salvar o deck." };
  let shareSlug: string | null = null;
  if (parsed.data.visibility === "unlisted") {
    if (parsed.data.id) {
      const { data: currentDeck } = await supabase
        .from("decks")
        .select("share_slug")
        .eq("id", parsed.data.id)
        .eq("owner_id", userId)
        .maybeSingle();
      shareSlug = currentDeck?.share_slug ?? null;
    }
    shareSlug ??= randomBytes(12).toString("base64url").toLowerCase();
  }
  const deckMutation = parsed.data.id
    ? supabase
        .from("decks")
        .update({
          name: parsed.data.name,
          description: parsed.data.description,
          format: parsed.data.format,
          visibility: parsed.data.visibility,
          share_slug: shareSlug,
        })
        .eq("id", parsed.data.id)
        .eq("owner_id", userId)
    : supabase.from("decks").insert({
        owner_id: userId,
        name: parsed.data.name,
        description: parsed.data.description,
        format: parsed.data.format,
        visibility: parsed.data.visibility,
        share_slug: shareSlug,
      });
  const { data: deck, error } = await deckMutation.select("id, share_slug").single();
  if (error || !deck)
    return {
      ok: false as const,
      message: parsed.data.id
        ? "Não foi possível atualizar este deck."
        : "Não foi possível criar o deck.",
    };

  let previousCards: Array<{
    scryfall_id: string;
    oracle_id: string | null;
    reference_name: string;
    quantity: number;
    section: "main" | "sideboard" | "commander" | "maybeboard";
  }> = [];
  if (parsed.data.id) {
    const { data: existingCards } = await supabase
      .from("deck_cards")
      .select("scryfall_id, oracle_id, reference_name, quantity, section")
      .eq("deck_id", deck.id);
    previousCards = existingCards ?? [];
    const { error: clearError } = await supabase.from("deck_cards").delete().eq("deck_id", deck.id);
    if (clearError)
      return { ok: false as const, message: "Não foi possível atualizar as cartas do deck." };
  }

  if (parsed.data.cards.length) {
    const { error: cardsError } = await supabase.from("deck_cards").insert(
      parsed.data.cards.map((card) => ({
        deck_id: deck.id,
        scryfall_id: card.scryfallId,
        oracle_id: card.oracleId,
        reference_name: card.referenceName,
        quantity: card.quantity,
        section: card.section,
      })),
    );
    if (cardsError) {
      if (parsed.data.id && previousCards.length) {
        await supabase
          .from("deck_cards")
          .insert(previousCards.map((card) => ({ ...card, deck_id: deck.id })));
      } else if (!parsed.data.id) {
        await supabase.from("decks").delete().eq("id", deck.id);
      }
      return { ok: false as const, message: "O deck não foi salvo porque uma carta era inválida." };
    }
  }
  revalidatePath("/decks");
  return {
    ok: true as const,
    id: deck.id,
    shareSlug: deck.share_slug,
    message: "Deck salvo com sucesso.",
  };
}

export async function deleteDeck(formData: FormData) {
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const supabase = await getSupabaseServerClient();
  if (!supabase) return;
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return;
  await supabase.from("decks").delete().eq("id", id.data).eq("owner_id", userId);
  revalidatePath("/decks");
}

export async function duplicateDeck(formData: FormData) {
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const supabase = await getSupabaseServerClient();
  if (!supabase) return;
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return;
  const { data: source } = await supabase
    .from("decks")
    .select(
      "name, description, format, deck_cards(scryfall_id, oracle_id, reference_name, quantity, section)",
    )
    .eq("id", id.data)
    .eq("owner_id", userId)
    .single();
  if (!source) return;
  const { data: copy } = await supabase
    .from("decks")
    .insert({
      owner_id: userId,
      name: `${source.name} — cópia`.slice(0, 80),
      description: source.description,
      format: source.format,
      visibility: "private",
    })
    .select("id")
    .single();
  if (copy && source.deck_cards.length)
    await supabase
      .from("deck_cards")
      .insert(source.deck_cards.map((card) => ({ ...card, deck_id: copy.id })));
  revalidatePath("/decks");
}
