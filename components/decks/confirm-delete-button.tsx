"use client";

import { Trash2 } from "lucide-react";

export function ConfirmDeleteButton({ name }: { name: string }) {
  return (
    <button
      type="submit"
      onClick={(event) => {
        if (!window.confirm(`Excluir “${name}”? Esta ação não pode ser desfeita.`))
          event.preventDefault();
      }}
      className="button-ghost hover:text-danger px-3"
      aria-label={`Excluir ${name}`}
    >
      <Trash2 aria-hidden="true" size={17} />
    </button>
  );
}
