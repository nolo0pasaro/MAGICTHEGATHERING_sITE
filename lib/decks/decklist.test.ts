import { describe, expect, it } from "vitest";
import { exportDecklist, parseDecklist, validateDeck } from "@/lib/decks/decklist";
import type { DraftCard } from "@/components/decks/deck-draft-provider";

describe("decklists", () => {
  it("interpreta seções, quantidades e linhas de exportadores comuns", () => {
    expect(parseDecklist("Deck:\n4 Lightning Bolt (M10) 146\n\nSideboard:\n2x Negate")).toEqual([
      { name: "Lightning Bolt", quantity: 4, section: "main" },
      { name: "Negate", quantity: 2, section: "sideboard" },
    ]);
  });

  it("exporta uma lista estável por seção", () => {
    const cards = [
      {
        card: {
          id: "1",
          oracleId: null,
          name: "Negate",
          printedName: null,
          manaCost: "",
          typeLine: "Instant",
          colors: [],
          colorIdentity: [],
          setCode: "TST",
          setName: "Test",
          collectorNumber: "1",
          releasedAt: "2026-01-01",
          language: "en",
          image: null,
          cardFaces: [],
        },
        quantity: 2,
        section: "sideboard",
      },
    ] satisfies DraftCard[];
    expect(exportDecklist(cards)).toBe("Sideboard:\n2 Negate");
    expect(validateDeck(cards, "standard")).toContain(
      "O deck principal precisa ter pelo menos 60 cartas.",
    );
  });
});
