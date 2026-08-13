import type { CardSearchParams } from "@/types/card";

export function buildScryfallQuery(params: CardSearchParams): string {
  const parts: string[] = [];
  if (params.q) parts.push(params.q);
  if (params.colors.length) {
    const value = params.colors.filter((color) => color !== "C").join("");
    if (params.colors.includes("C") && !value) parts.push("c=c");
    else if (value) parts.push(`id<=${value}`);
  }
  if (params.type) parts.push(`t:${quoteIfNeeded(params.type)}`);
  if (params.format) parts.push(`f:${quoteIfNeeded(params.format)}`);
  return parts.join(" ");
}

function quoteIfNeeded(value: string) {
  return /\s/.test(value) ? `"${value.replaceAll('"', "")}"` : value;
}
