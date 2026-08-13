import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { notFound } from "next/navigation";
import { findPortuguesePrint, getCard, ScryfallError } from "@/lib/scryfall/client";
import { cardIdSchema } from "@/lib/scryfall/schemas";

export default async function CardDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!cardIdSchema.safeParse(id).success) notFound();

  const card = await loadCard(id);
  const title = card.printedName ?? card.name;
  const body = card.printedText ?? card.oracleText;
  const type = card.printedTypeLine ?? card.typeLine;

  return (
    <article className="container-shell py-10 sm:py-16">
      <Link href="/cartas" className="button-ghost -ml-3">
        <ArrowLeft aria-hidden="true" size={18} />
        Voltar para cartas
      </Link>
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(280px,430px)_1fr]">
        <div className="bg-surface relative mx-auto aspect-[488/680] w-full max-w-[430px] overflow-hidden rounded-[1.35rem]">
          {card.image ? (
            <Image
              unoptimized
              src={card.image}
              alt={`Carta ${title}`}
              fill
              priority
              sizes="430px"
              className="object-contain"
            />
          ) : (
            <div className="text-muted flex h-full items-center justify-center">
              Imagem indisponível
            </div>
          )}
        </div>
        <div className="min-w-0">
          <p className="eyebrow">
            {card.setName} · {card.setCode} #{card.collectorNumber}
          </p>
          <h1 className="display-title mt-4 text-6xl sm:text-7xl">{title}</h1>
          {card.printedName && card.printedName !== card.name && (
            <p className="text-muted mt-2 text-sm">Nome Oracle: {card.name}</p>
          )}
          <p className="mt-6 border-y border-white/10 py-4 font-semibold text-[#d8d2e0]">{type}</p>
          <div className="mt-6 text-base leading-8 whitespace-pre-line text-[#c9c2d1]">
            {body || "Texto não disponível para esta impressão."}
          </div>

          {card.cardFaces.length > 1 && (
            <section className="mt-8" aria-labelledby="faces-title">
              <h2 id="faces-title" className="text-lg font-bold">
                Faces da carta
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {card.cardFaces.map((face) => (
                  <div key={face.name} className="surface rounded-xl p-4">
                    <h3 className="font-bold">{face.printedName ?? face.name}</h3>
                    <p className="text-muted mt-2 text-sm leading-6 whitespace-pre-line">
                      {face.printedText ?? face.oracleText}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <dl className="mt-8 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-muted text-xs tracking-wider uppercase">Artista</dt>
              <dd className="mt-1 font-semibold">{card.artist ?? "Não informado"}</dd>
            </div>
            <div>
              <dt className="text-muted text-xs tracking-wider uppercase">Lançamento</dt>
              <dd className="mt-1 font-semibold">
                {new Intl.DateTimeFormat("pt-BR").format(new Date(card.releasedAt))}
              </dd>
            </div>
            <div>
              <dt className="text-muted text-xs tracking-wider uppercase">Raridade</dt>
              <dd className="mt-1 font-semibold capitalize">{card.rarity}</dd>
            </div>
            <div>
              <dt className="text-muted text-xs tracking-wider uppercase">Idioma exibido</dt>
              <dd className="mt-1 font-semibold">
                {card.language === "pt" ? "Português oficial" : card.language.toUpperCase()}
              </dd>
            </div>
          </dl>
          <a
            href={card.scryfallUri}
            target="_blank"
            rel="noreferrer"
            className="button-secondary mt-8"
          >
            Ver no Scryfall <ExternalLink aria-hidden="true" size={17} />
          </a>
        </div>
      </div>
    </article>
  );
}

async function loadCard(id: string) {
  try {
    const base = await getCard(id);
    return base.language === "pt" || !base.oracleId
      ? base
      : ((await findPortuguesePrint(base.oracleId)) ?? base);
  } catch (error) {
    if (error instanceof ScryfallError && error.status === 404) notFound();
    throw error;
  }
}
