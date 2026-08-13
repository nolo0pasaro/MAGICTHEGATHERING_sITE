import { NextRequest, NextResponse } from "next/server";
import { ScryfallError, searchCards } from "@/lib/scryfall/client";
import { cardSearchSchema } from "@/lib/scryfall/schemas";

export async function GET(request: NextRequest) {
  const parsed = cardSearchSchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ message: "Parâmetros de busca inválidos." }, { status: 400 });
  }

  try {
    const result = await searchCards(parsed.data);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=86400" },
    });
  } catch (error) {
    if (error instanceof ScryfallError) {
      const status = [400, 404, 429].includes(error.status) ? error.status : 503;
      return NextResponse.json({ message: error.message }, { status });
    }
    return NextResponse.json(
      { message: "A consulta de cartas está indisponível no momento." },
      { status: 503 },
    );
  }
}
