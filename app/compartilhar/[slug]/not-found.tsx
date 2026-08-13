import Link from "next/link";
export default function SharedNotFound() {
  return (
    <div className="container-shell py-24 text-center">
      <p className="eyebrow">Link indisponível</p>
      <h1 className="display-title mt-4 text-6xl">Este deck não está compartilhado.</h1>
      <p className="text-muted mt-4">
        O link pode ter sido revogado, alterado ou digitado incorretamente.
      </p>
      <Link href="/" className="button-primary mt-8">
        Ir para o início
      </Link>
    </div>
  );
}
