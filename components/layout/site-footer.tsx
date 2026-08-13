import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-white/5 py-12">
      <div className="container-shell">
        <div className="mx-auto flex max-w-lg items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-white/15" />
          <Image
            src="/images/surveiltap-emblem.png"
            alt=""
            width={46}
            height={46}
            className="h-10 w-10 rounded-full object-cover opacity-80"
          />
          <span className="h-px flex-1 bg-white/15" />
        </div>
        <p className="mt-2 text-center text-sm tracking-wide text-[#776e89]">
          Conhecimento. Estratégia. Vitória.
        </p>
        <div className="text-muted mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-xs">
          <Link href="/sobre" className="hover:text-white">
            Sobre e atribuições
          </Link>
          <a
            href="https://scryfall.com"
            rel="noreferrer"
            target="_blank"
            className="hover:text-white"
          >
            Dados por Scryfall
          </a>
          <span>Projeto acadêmico não oficial e gratuito.</span>
        </div>
      </div>
    </footer>
  );
}
