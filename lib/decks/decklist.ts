import type { DraftCard } from "@/components/decks/deck-draft-provider";
import type { DeckSection } from "@/types/deck";

export interface ParsedDecklistEntry {
  name: string;
  quantity: number;
  section: DeckSection;
}

const sectionHeadings: Record<string, DeckSection> = {
  deck: "main",
  main: "main",
  principal: "main",
  sideboard: "sideboard",
  reserva: "sideboard",
  commander: "commander",
  comandante: "commander",
  maybeboard: "maybeboard",
  talvez: "maybeboard",
};

export function parseDecklist(input: string): ParsedDecklistEntry[] {
  let section: DeckSection = "main";
  const entries = new Map<string, ParsedDecklistEntry>();

  for (const rawLine of input.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || line.startsWith("//")) continue;
    const heading = line.replace(/:$/, "").toLocaleLowerCase("pt-BR");
    if (sectionHeadings[heading]) {
      section = sectionHeadings[heading];
      continue;
    }
    const match = line.match(/^(\d{1,2})\s*x?\s+(.+?)(?:\s+\([A-Za-z0-9]+\)\s+\d+)?$/i);
    if (!match) continue;
    const quantity = Math.min(99, Math.max(1, Number(match[1])));
    const name = match[2]?.trim();
    if (!name) continue;
    const key = `${section}:${name.toLocaleLowerCase("pt-BR")}`;
    const current = entries.get(key);
    entries.set(key, {
      name,
      section,
      quantity: Math.min(99, quantity + (current?.quantity ?? 0)),
    });
  }
  return [...entries.values()];
}

export function exportDecklist(cards: DraftCard[]): string {
  const labels: Record<DeckSection, string> = {
    main: "Deck",
    sideboard: "Sideboard",
    commander: "Comandante",
    maybeboard: "Maybeboard",
  };
  return (["main", "sideboard", "commander", "maybeboard"] as DeckSection[])
    .map((section) => {
      const lines = cards
        .filter((item) => item.section === section)
        .sort((a, b) => a.card.name.localeCompare(b.card.name))
        .map((item) => `${item.quantity} ${item.card.name}`);
      return lines.length ? `${labels[section]}:\n${lines.join("\n")}` : "";
    })
    .filter(Boolean)
    .join("\n\n");
}

export function validateDeck(cards: DraftCard[], format: string) {
  const issues: string[] = [];
  const main = cards
    .filter((item) => item.section === "main")
    .reduce((sum, item) => sum + item.quantity, 0);
  const commander = cards
    .filter((item) => item.section === "commander")
    .reduce((sum, item) => sum + item.quantity, 0);
  if (format === "commander") {
    if (main + commander !== 100) issues.push("Commander exige 100 cartas contando o comandante.");
    if (commander !== 1) issues.push("Selecione exatamente um comandante.");
  } else if (main < 60) issues.push("O deck principal precisa ter pelo menos 60 cartas.");
  const excessive = cards.filter(
    (item) =>
      !["commander", "maybeboard"].includes(item.section) &&
      item.quantity > 4 &&
      !item.card.typeLine.toLowerCase().includes("basic land"),
  );
  if (format !== "commander" && excessive.length)
    issues.push(
      "Há cartas com mais de quatro cópias; confirme se são terrenos básicos ou exceções do formato.",
    );
  return issues;
}
