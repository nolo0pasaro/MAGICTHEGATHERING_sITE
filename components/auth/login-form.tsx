"use client";

import { useActionState } from "react";
import { Mail } from "lucide-react";
import { sendMagicLink, type LoginState } from "@/app/login/actions";

const initialState: LoginState = { status: "idle", message: "" };

export function LoginForm() {
  const [state, action, pending] = useActionState(sendMagicLink, initialState);
  return (
    <form action={action} className="mt-6">
      <label htmlFor="email" className="text-sm font-bold">
        E-mail
      </label>
      <div className="focus-within:border-brand-soft/50 mt-2 flex min-h-13 items-center gap-3 rounded-xl border border-white/10 bg-[#0d0c14] px-4">
        <Mail aria-hidden="true" size={19} className="text-muted" />
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="voce@exemplo.com"
          className="min-w-0 flex-1 bg-transparent"
        />
      </div>
      <button type="submit" className="button-primary mt-3 w-full" disabled={pending}>
        {pending ? "Enviando…" : "Receber link de acesso"}
      </button>
      {state.message && (
        <p
          className={`mt-4 rounded-lg border p-3 text-sm ${state.status === "success" ? "border-success/30 text-success" : "border-danger/30 text-danger"}`}
          role="status"
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
