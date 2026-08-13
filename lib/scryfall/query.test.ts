import { describe, expect, it } from "vitest";
import { buildScryfallQuery } from "@/lib/scryfall/query";

describe("consulta Scryfall", () => {
  it("combina texto, identidade, tipo e formato sem perder o termo do usuário", () => {
    expect(
      buildScryfallQuery({
        q: "draw card",
        page: 1,
        colors: ["U", "B"],
        type: "legendary creature",
        format: "commander",
        order: "name",
        direction: "auto",
      }),
    ).toBe('draw card id<=UB t:"legendary creature" f:commander');
  });

  it("representa incolor de forma explícita", () => {
    expect(
      buildScryfallQuery({
        q: "",
        page: 1,
        colors: ["C"],
        type: "",
        format: "",
        order: "name",
        direction: "auto",
      }),
    ).toBe("c=c");
  });
});
