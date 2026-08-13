"use client";

export default function CardsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container-shell py-24 text-center">
      <h1 className="display-title text-5xl">A pesquisa falhou.</h1>
      <p className="text-muted mt-4">Tente novamente em alguns instantes.</p>
      <button type="button" onClick={reset} className="button-primary mt-7">
        Tentar novamente
      </button>
    </div>
  );
}
