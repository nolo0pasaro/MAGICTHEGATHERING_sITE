import { NextResponse } from "next/server";
import { z } from "zod";
import { getCardsByNames, ScryfallError } from "@/lib/scryfall/client";

const schema = z.object({ names: z.array(z.string().trim().min(1).max(180)).min(1).max(75) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Decklist inválida." }, { status: 400 });
  try {
    return NextResponse.json(await getCardsByNames([...new Set(parsed.data.names)]));
  } catch (error) {
    if (error instanceof ScryfallError)
      return NextResponse.json(
        { message: error.message },
        { status: error.status === 429 ? 429 : 400 },
      );
    return NextResponse.json({ message: "Não foi possível importar a decklist." }, { status: 503 });
  }
}
