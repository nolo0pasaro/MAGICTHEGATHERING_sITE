import Link from "next/link";
import { Copy, Plus } from "lucide-react";
import { deleteDeck, duplicateDeck } from "@/app/decks/actions";
import { ConfirmDeleteButton } from "@/components/decks/confirm-delete-button";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const metadata = { title: "Meus decks" };

export default async function DecksPage() {
  const supabase = await getSupabaseServerClient();
  const { data: claims } = supabase ? await supabase.auth.getClaims() : { data: null };
  const userId = claims?.claims?.sub;
  const { data: decks } =
    userId && supabase
      ? await supabase
          .from("decks")
          .select(
            "id, name, description, format, visibility, share_slug, updated_at, deck_cards(quantity)",
          )
          .order("updated_at", { ascending: false })
      : { data: [] };

  return (
    <div className="container-shell py-14">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow">Biblioteca pessoal</p>
          <h1 className="display-title mt-3 text-6xl">Meus decks</h1>
          <p className="text-muted mt-4">Privados por padrão. Compartilhe apenas quando decidir.</p>
        </div>
        <Link href="/decks/novo" className="button-primary">
          <Plus aria-hidden="true" size={18} />
          Criar deck
        </Link>
      </div>

      {!userId ? (
        <section className="surface mt-10 rounded-3xl p-10 text-center">
          <h2 className="text-xl font-bold">Entre para acessar sua biblioteca</h2>
          <p className="text-muted mx-auto mt-3 max-w-lg">
            O rascunho do construtor funciona localmente; uma conta é necessária para salvar e
            compartilhar.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/login" className="button-primary">
              Entrar
            </Link>
            <Link href="/decks/novo" className="button-secondary">
              Continuar rascunho
            </Link>
          </div>
        </section>
      ) : !decks?.length ? (
        <section className="surface mt-10 rounded-3xl p-10 text-center">
          <h2 className="text-xl font-bold">Sua biblioteca está vazia</h2>
          <p className="text-muted mt-3">Crie o primeiro deck ou importe uma lista em texto.</p>
          <Link href="/decks/novo" className="button-primary mt-6">
            Começar agora
          </Link>
        </section>
      ) : (
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {decks.map((deck) => {
            const count = deck.deck_cards.reduce((sum, card) => sum + card.quantity, 0);
            return (
              <article key={deck.id} className="surface rounded-2xl p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-brand-soft text-xs tracking-wider uppercase">
                      {deck.format}
                    </p>
                    <h2 className="mt-2 text-xl font-bold">{deck.name}</h2>
                  </div>
                  <span className="text-muted rounded-full border border-white/10 px-2 py-1 text-xs">
                    {deck.visibility === "private" ? "Privado" : "Por link"}
                  </span>
                </div>
                <p className="text-muted mt-3 line-clamp-2 min-h-12 text-sm leading-6">
                  {deck.description || "Sem descrição."}
                </p>
                <p className="mt-5 text-sm font-semibold">{count} cartas</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href={`/decks/${deck.id}/editar`} className="button-secondary flex-1">
                    Editar
                  </Link>
                  <form action={duplicateDeck}>
                    <input type="hidden" name="id" value={deck.id} />
                    <button
                      type="submit"
                      className="button-ghost px-3"
                      aria-label={`Duplicar ${deck.name}`}
                    >
                      <Copy aria-hidden="true" size={17} />
                    </button>
                  </form>
                  <form action={deleteDeck}>
                    <input type="hidden" name="id" value={deck.id} />
                    <ConfirmDeleteButton name={deck.name} />
                  </form>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
