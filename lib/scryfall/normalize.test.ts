import { describe, expect, it } from "vitest";
import {
  normalizeCardDetails,
  normalizeCardSummary,
  type ScryfallCard,
} from "@/lib/scryfall/normalize";

const multiface: ScryfallCard = {
  id: "11111111-1111-4111-8111-111111111111",
  oracle_id: "22222222-2222-4222-8222-222222222222",
  name: "Frente // Verso",
  set: "tst",
  set_name: "Conjunto de teste",
  collector_number: "7",
  released_at: "2026-01-01",
  lang: "pt",
  card_faces: [
    {
      name: "Front",
      printed_name: "Frente",
      oracle_text: "Draw a card.",
      printed_text: "Compre um card.",
      image_uris: { normal: "https://cards.scryfall.io/front.jpg" },
    },
    {
      name: "Back",
      printed_name: "Verso",
      oracle_text: "Create a token.",
      printed_text: "Crie uma ficha.",
    },
  ],
};

describe("normalização de cartas", () => {
  it("usa a primeira imagem disponível em cartas multiface", () => {
    const card = normalizeCardSummary(multiface);
    expect(card.image).toBe("https://cards.scryfall.io/front.jpg");
    expect(card.cardFaces).toHaveLength(2);
    expect(card.cardFaces[0]?.printedText).toBe("Compre um card.");
  });

  it("mantém texto impresso oficial separado do Oracle", () => {
    const card = normalizeCardDetails({
      ...multiface,
      oracle_text: "Draw a card.",
      printed_text: "Compre um card.",
    });
    expect(card.oracleText).toBe("Draw a card.");
    expect(card.printedText).toBe("Compre um card.");
  });
});
