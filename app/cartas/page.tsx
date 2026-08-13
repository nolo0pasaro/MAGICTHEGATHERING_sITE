import { Suspense } from "react";
import { CardSearchExperience } from "@/components/cards/card-search-experience";

export const metadata = { title: "Pesquisar cartas" };

export default function CardsPage() {
  return (
    <Suspense
      fallback={
        <div className="container-shell text-muted min-h-[70vh] py-20">Preparando a pesquisa…</div>
      }
    >
      <CardSearchExperience />
    </Suspense>
  );
}
