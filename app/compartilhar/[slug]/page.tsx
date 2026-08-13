import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const slugSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{9,63}$/);

interface SharedCard {
  id: string;
  scryfall_id: string;
  oracle_id: string | null;
  reference_name: string;
  quantity: number;
  section: string;
}
interface SharedDeck {
  id: string;
  name: string;
  description: string;
  format: string;
  updated_at: string;
  cards: SharedCard[];
}

export default async function SharedDeckPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugSchema.safeParse(slug).success) notFound();
  const supabase = await getSupabaseServerClient();
  if (!supabase) notFound();
  const { data, error } = await supabase.rpc("get_shared_deck", { p_slug: slug });
  if (error || !data) notFound();
  const deck = data as unknown as SharedDeck;
  const groups = Object.groupBy(deck.cards, (card) => card.section);

  return (
    <article className="container-shell py-16">
      <p className="eyebrow">Deck compartilhado</p>
      <h1 className="display-title mt-4 text-6xl">{deck.name}</h1>
      <p className="text-muted mt-5 max-w-2xl text-lg leading-8">
        {deck.description || "Sem descrição."}
      </p>
      <div className="mt-8 flex flex-wrap gap-3 text-sm">
        <span className="rounded-full border border-white/10 px-3 py-2">{deck.format}</span>
        <span className="rounded-full border border-white/10 px-3 py-2">
          {deck.cards.reduce((sum, card) => sum + card.quantity, 0)} cartas
        </span>
      </div>
      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        {["commander", "main", "sideboard", "maybeboard"].map((section) =>
          groups[section]?.length ? (
            <section key={section} className="surface rounded-2xl p-5">
              <h2 className="font-bold capitalize">{section}</h2>
              <ul className="mt-4 space-y-2">
                {groups[section]?.map((card) => (
                  <li
                    key={card.id}
                    className="flex justify-between gap-4 rounded-lg bg-white/[0.035] px-3 py-2 text-sm"
                  >
                    <span>{card.reference_name}</span>
                    <strong className="text-brand-soft">{card.quantity}×</strong>
                  </li>
                ))}
              </ul>
            </section>
          ) : null,
        )}
      </div>
      <Link href="/" className="button-secondary mt-10">
        Conhecer o SurveilTAP
      </Link>
    </article>
  );
}
