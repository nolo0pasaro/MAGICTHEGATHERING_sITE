import { LogIn } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { signInWithGoogle } from "./actions";

export const metadata = { title: "Entrar" };

export default function LoginPage() {
  const configured = isSupabaseConfigured();
  return (
    <div className="container-shell grid min-h-[70vh] place-items-center py-16">
      <section className="surface w-full max-w-md rounded-3xl p-7 sm:p-10">
        <p className="eyebrow">Sua coleção continua aqui</p>
        <h1 className="display-title mt-4 text-5xl">Entre no SurveilTAP</h1>
        <p className="text-muted mt-4 text-sm leading-6">
          Pesquise sem conta. Entre apenas para salvar, compartilhar e acessar seus decks.
        </p>
        {!configured && (
          <p className="border-editorial/30 bg-editorial/5 text-editorial mt-5 rounded-xl border p-4 text-sm">
            Ambiente sem Supabase: a interface pública e o rascunho local continuam disponíveis, mas
            o login está desabilitado.
          </p>
        )}
        <form action={signInWithGoogle} className="mt-7">
          <button type="submit" className="button-secondary w-full" disabled={!configured}>
            <LogIn aria-hidden="true" size={18} />
            Continuar com Google
          </button>
        </form>
        <div className="text-muted my-6 flex items-center gap-3 text-xs tracking-wider uppercase">
          <span className="h-px flex-1 bg-white/10" />
          ou
          <span className="h-px flex-1 bg-white/10" />
        </div>
        <LoginForm />
      </section>
    </div>
  );
}
