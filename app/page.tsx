import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Layers3, Search, Sparkles, TestTube2 } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { QuickSearch } from "@/components/search/quick-search";

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-white/5">
        <div className="container-shell grid min-h-[620px] items-center gap-10 py-12 lg:grid-cols-[0.9fr_1.1fr] lg:py-14">
          <Reveal className="relative z-10 max-w-2xl">
            <p className="eyebrow">Coleção premium</p>
            <h1 className="display-title mt-5 text-6xl sm:text-7xl lg:text-[4.5rem] xl:text-[5.25rem]">
              Descubra <span className="text-brand-soft">cartas.</span>
              <br />
              Crie sem <span className="text-brand-soft">limites.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-[#b5aec0]">
              Explore milhares de cartas, encontre impressões em português e transforme cada ideia
              em um deck pronto para jogar.
            </p>
            <QuickSearch />
          </Reveal>

          <Reveal className="relative min-h-[360px] lg:min-h-[520px]">
            <Image
              src="/images/hero-cards.png"
              alt="Quatro cartas de fantasia originais dispostas sobre uma mesa escura"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-contain object-center lg:object-right"
            />
          </Reveal>
        </div>
      </section>

      <section className="container-shell py-14 sm:py-20">
        <Reveal className="border-brand-soft/20 bg-surface grid items-center overflow-hidden rounded-3xl border lg:grid-cols-[1fr_1.1fr]">
          <div className="relative min-h-[360px] lg:min-h-[520px]">
            <Image
              src="/images/deck-card-backs.png"
              alt="Cinco cartas com o símbolo original do SurveilTAP no verso"
              fill
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover"
            />
          </div>
          <div className="p-8 sm:p-12 lg:p-16">
            <p className="eyebrow">Do conceito ao playtest</p>
            <h2 className="display-title mt-4 text-5xl sm:text-6xl">Construa seu deck.</h2>
            <p className="text-muted mt-6 max-w-xl text-lg leading-8">
              Adicione cartas, organize comandante e sideboard, valide o formato e teste a mão
              inicial sem sair do mesmo espaço.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/decks/novo" className="button-primary">
                <Layers3 aria-hidden="true" size={19} />
                Abrir construtor
              </Link>
              <Link href="/decks" className="button-secondary">
                Ver meus decks
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="container-shell pb-16">
        <Reveal>
          <div className="max-w-2xl">
            <p className="eyebrow">Uma jornada completa</p>
            <h2 className="display-title mt-4 text-5xl">Da descoberta à mesa.</h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Search,
                title: "Pesquise com precisão",
                text: "Filtros úteis, URL compartilhável e dados oficiais do Scryfall.",
              },
              {
                icon: Sparkles,
                title: "Construa com clareza",
                text: "Quantidades, seções e feedback de formato em uma interface focada.",
              },
              {
                icon: TestTube2,
                title: "Teste antes de jogar",
                text: "Embaralhe, compre, faça mulligan e organize o campo por toque ou mouse.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <article key={title} className="surface rounded-2xl p-6">
                <span className="border-brand-soft/20 bg-brand/10 text-brand-soft flex h-11 w-11 items-center justify-center rounded-xl border">
                  <Icon aria-hidden="true" size={21} />
                </span>
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="text-muted mt-2 text-sm leading-6">{text}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </section>
    </>
  );
}
