"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export interface LoginState {
  status: "idle" | "success" | "error";
  message: string;
}

const emailSchema = z.string().trim().email("Informe um e-mail válido.").max(254);

export async function sendMagicLink(_state: LoginState, formData: FormData): Promise<LoginState> {
  const email = emailSchema.safeParse(formData.get("email"));
  if (!email.success)
    return { status: "error", message: email.error.issues[0]?.message ?? "E-mail inválido." };
  const supabase = await getSupabaseServerClient();
  if (!supabase)
    return { status: "error", message: "Configure o Supabase para habilitar o login." };
  const headerStore = await headers();
  const origin =
    headerStore.get("origin") ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.signInWithOtp({
    email: email.data,
    options: { emailRedirectTo: `${origin}/auth/callback?next=/decks` },
  });
  if (error)
    return { status: "error", message: "Não foi possível enviar o link. Tente novamente." };
  return { status: "success", message: "Link enviado. Confira sua caixa de entrada e o spam." };
}

export async function signInWithGoogle() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) redirect("/login?erro=configuracao");
  const headerStore = await headers();
  const origin =
    headerStore.get("origin") ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback?next=/decks` },
  });
  if (error || !data.url) redirect("/login?erro=oauth");
  redirect(data.url);
}

export async function signOut() {
  const supabase = await getSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}
