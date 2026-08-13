import Link from "next/link";

export default function CardNotFound() {
  return (
    <div className="container-shell py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="display-title mt-4 text-6xl">Carta não encontrada.</h1>
      <p className="text-muted mt-4">
        O identificador pode estar incorreto ou a impressão não está mais disponível.
      </p>
      <Link href="/cartas" className="button-primary mt-8">
        Voltar à pesquisa
      </Link>
    </div>
  );
}
