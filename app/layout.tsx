import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { DeckDraftProvider } from "@/components/decks/deck-draft-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "SurveilTAP — Conhecimento. Estratégia. Vitória.",
    template: "%s | SurveilTAP",
  },
  description: "Pesquise cartas em português, construa decks e teste suas estratégias.",
  icons: { icon: "/images/surveiltap-emblem.png" },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#090711",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${cormorant.variable}`}>
      <body>
        <DeckDraftProvider>
          <a
            href="#conteudo"
            className="bg-brand sr-only z-50 rounded-md px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
          >
            Pular para o conteúdo
          </a>
          <SiteHeader />
          <main id="conteudo">{children}</main>
          <SiteFooter />
        </DeckDraftProvider>
      </body>
    </html>
  );
}
