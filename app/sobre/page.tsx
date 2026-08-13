export const metadata = { title: "Sobre e atribuições" };

export default function AboutPage() {
  return (
    <article className="container-shell max-w-3xl py-20">
      <p className="eyebrow">Transparência</p>
      <h1 className="display-title mt-4 text-6xl">Sobre o SurveilTAP</h1>
      <div className="mt-10 space-y-6 text-base leading-8 text-[#c6bfce]">
        <p>
          O SurveilTAP é um MVP gratuito e acadêmico voltado a pesquisa, organização e playtest de
          decks.
        </p>
        <p>
          Este é um projeto de fã não oficial, não aprovado nem patrocinado pela Wizards of the
          Coast. Magic: The Gathering, nomes, cartas e marcas relacionadas pertencem aos seus
          respectivos titulares.
        </p>
        <p>
          Dados e imagens de cartas são disponibilizados pelo Scryfall. As ilustrações
          institucionais e a identidade visual do produto foram criadas especificamente para esta
          reformulação.
        </p>
      </div>
    </article>
  );
}
