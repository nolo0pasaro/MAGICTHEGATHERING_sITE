"use client";

import { ArrowRight, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function QuickSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = query.trim();
    router.push(normalized ? `/cartas?q=${encodeURIComponent(normalized)}` : "/cartas");
  }

  return (
    <form onSubmit={submit} role="search" className="mt-8 max-w-xl">
      <label htmlFor="hero-search" className="sr-only">
        Buscar cartas
      </label>
      <div className="surface flex flex-col rounded-2xl p-1.5 sm:flex-row sm:items-center">
        <div className="flex min-h-14 flex-1 items-center gap-3 px-4">
          <Search aria-hidden="true" className="text-muted shrink-0" />
          <input
            id="hero-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Busque por nome, efeito ou coleção"
            className="min-w-0 flex-1 bg-transparent text-base text-white placeholder:text-[#7f778d]"
          />
        </div>
        <button type="submit" className="button-primary min-h-13 sm:px-6">
          Buscar cartas
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </div>
      <p className="mt-3 text-sm text-[#7f778d]">
        Ex.: relâmpago, anular, criaturas voadoras, Ixalan
      </p>
    </form>
  );
}
