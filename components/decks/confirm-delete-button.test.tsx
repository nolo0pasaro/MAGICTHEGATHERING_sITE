import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDeleteButton } from "@/components/decks/confirm-delete-button";

describe("confirmação de exclusão", () => {
  it("impede o envio quando o usuário cancela", () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <ConfirmDeleteButton name="Controle azul" />
      </form>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Excluir Controle azul" }));
    expect(window.confirm).toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
