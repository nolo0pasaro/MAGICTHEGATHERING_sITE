import "server-only";

import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import {
  normalizeCardDetails,
  normalizeCardSummary,
  type ScryfallCard,
} from "@/lib/scryfall/normalize";
import { buildScryfallQuery } from "@/lib/scryfall/query";
import type { CardDetails, CardSearchParams, PaginatedCards } from "@/types/card";

const API = "https://api.scryfall.com";
const inflight = new Map<string, Promise<unknown>>();
let localQueue = Promise.resolve();
let lastLocalRequestAt = 0;

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      })
    : null;
const limiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(8, "1 s"),
      prefix: "surveiltap:scryfall",
    })
  : null;

export class ScryfallError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ScryfallError";
  }
}

async function reserveRequestSlot() {
  if (limiter) {
    const result = await limiter.limit("global");
    if (!result.success) throw new ScryfallError(429, "Limite temporário de consultas atingido.");
    return;
  }

  const reservation = localQueue.then(async () => {
    const wait = Math.max(0, 125 - (Date.now() - lastLocalRequestAt));
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    lastLocalRequestAt = Date.now();
  });
  localQueue = reservation.catch(() => undefined);
  await reservation;
}

async function request<T>(path: string, cacheSeconds = 900): Promise<T> {
  const existing = inflight.get(path) as Promise<T> | undefined;
  if (existing) return existing;

  const promise = (async () => {
    await reserveRequestSlot();

    const response = await fetch(`${API}${path}`, {
      headers: {
        Accept: "application/json;q=0.9,*/*;q=0.8",
        "User-Agent":
          process.env.SCRYFALL_USER_AGENT ??
          "SurveilTAP/0.1 (+https://github.com/nolo0pasaro/MAGICTHEGATHERING_sITE)",
      },
      next: { revalidate: cacheSeconds },
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as { details?: string } | null;
      throw new ScryfallError(
        response.status,
        data?.details ?? "O Scryfall não respondeu como esperado.",
      );
    }

    return response.json() as Promise<T>;
  })();

  inflight.set(path, promise);
  try {
    return await promise;
  } finally {
    inflight.delete(path);
  }
}

interface ScryfallList {
  data: ScryfallCard[];
  has_more: boolean;
  total_cards: number;
}

export async function searchCards(params: CardSearchParams): Promise<PaginatedCards> {
  const query = buildScryfallQuery(params);
  const search = new URLSearchParams({ q: query });
  if (params.page > 1) search.set("page", String(params.page));
  if (params.order !== "name") search.set("order", params.order);
  if (params.direction !== "auto") search.set("dir", params.direction);
  const result = await request<ScryfallList>(`/cards/search?${search.toString()}`, 600);
  return {
    items: result.data.map(normalizeCardSummary),
    page: params.page,
    hasMore: result.has_more,
    total: result.total_cards,
    nextPage: result.has_more ? params.page + 1 : null,
  };
}

export async function getCard(id: string): Promise<CardDetails> {
  return normalizeCardDetails(
    await request<ScryfallCard>(`/cards/${encodeURIComponent(id)}`, 3600),
  );
}

export async function findPortuguesePrint(oracleId: string): Promise<CardDetails | null> {
  const params = new URLSearchParams({
    q: `oracleid:${oracleId} lang:pt`,
    unique: "prints",
    order: "released",
    dir: "desc",
  });
  try {
    const result = await request<ScryfallList>(`/cards/search?${params.toString()}`, 3600);
    const card = result.data[0];
    return card ? normalizeCardDetails(card) : null;
  } catch (error) {
    if (error instanceof ScryfallError && error.status === 404) return null;
    throw error;
  }
}

async function getCollection(identifiers: Array<{ name: string } | { id: string }>) {
  if (identifiers.length === 0) return { items: [], missing: [] };
  if (identifiers.length > 75)
    throw new ScryfallError(400, "Consulte no máximo 75 cartas diferentes por vez.");
  await reserveRequestSlot();
  const response = await fetch(`${API}/cards/collection`, {
    method: "POST",
    headers: {
      Accept: "application/json;q=0.9,*/*;q=0.8",
      "Content-Type": "application/json",
      "User-Agent":
        process.env.SCRYFALL_USER_AGENT ??
        "SurveilTAP/0.1 (+https://github.com/nolo0pasaro/MAGICTHEGATHERING_sITE)",
    },
    body: JSON.stringify({ identifiers }),
    cache: "no-store",
  });
  if (!response.ok)
    throw new ScryfallError(response.status, "Não foi possível identificar as cartas importadas.");
  const result = (await response.json()) as ScryfallList & { not_found?: { name?: string }[] };
  return {
    items: result.data.map(normalizeCardSummary),
    missing:
      result.not_found?.map((item) => item.name).filter((name): name is string => Boolean(name)) ??
      [],
  };
}

export async function getCardsByNames(names: string[]) {
  return getCollection(names.map((name) => ({ name })));
}

export async function getCardsByIds(ids: string[]) {
  return getCollection(ids.map((id) => ({ id })));
}
