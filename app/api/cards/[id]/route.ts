import { NextResponse } from "next/server";
import { getCard, ScryfallError } from "@/lib/scryfall/client";
import { cardIdSchema } from "@/lib/scryfall/schemas";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const parsed = cardIdSchema.safeParse(id);
  if (!parsed.success)
    return NextResponse.json({ message: "Identificador inválido." }, { status: 400 });

  try {
    return NextResponse.json(await getCard(parsed.data), {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch (error) {
    if (error instanceof ScryfallError) {
      return NextResponse.json(
        { message: error.status === 404 ? "Carta não encontrada." : error.message },
        { status: error.status === 404 ? 404 : 503 },
      );
    }
    return NextResponse.json({ message: "Não foi possível carregar a carta." }, { status: 503 });
  }
}
