"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

const links = [
  { href: "/cartas", label: "Cartas" },
  { href: "/decks", label: "Meus decks" },
  { href: "/decks/novo", label: "Construtor" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const activeHref = links
    .filter((link) => pathname === link.href || pathname.startsWith(`${link.href}/`))
    .sort((left, right) => right.href.length - left.href.length)[0]?.href;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#090711]/95 backdrop-blur-xl">
      <div className="container-shell flex min-h-20 items-center justify-between gap-6">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-3"
          aria-label="SurveilTAP — início"
        >
          <Image
            src="/images/surveiltap-emblem.png"
            alt=""
            width={54}
            height={54}
            className="h-12 w-12 rounded-full object-cover"
            priority
          />
          <span className="leading-none">
            <span className="block text-xl font-semibold tracking-tight">
              Surveil<span className="italic">TAP</span>
            </span>
            <span className="text-muted mt-1 block text-[0.68rem]">Decks de Magic & Cartas</span>
          </span>
        </Link>

        <nav aria-label="Navegação principal" className="hidden items-center gap-8 md:flex">
          {links.map((link) => {
            const active = activeHref === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative flex min-h-11 items-center px-1 text-sm font-semibold transition-colors",
                  active ? "text-brand-soft" : "text-[#c8c1d2] hover:text-white",
                )}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
                {active && <span className="bg-brand absolute inset-x-0 bottom-0 h-0.5" />}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:block">
          <Link href="/login" className="button-ghost">
            <LogIn aria-hidden="true" size={18} />
            Entrar
          </Link>
        </div>

        <button
          type="button"
          className="button-ghost p-3 md:!hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav
          id="menu-mobile"
          aria-label="Navegação móvel"
          className="border-t border-white/10 p-3 md:hidden"
        >
          <div className="container-shell grid gap-1">
            {links.map((link) => {
              const active = activeHref === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex min-h-12 items-center rounded-lg px-4 font-semibold hover:bg-white/5",
                    active ? "bg-brand/10 text-brand-soft" : "text-[#d8d2e0]",
                  )}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link href="/login" className="button-secondary mt-2" onClick={() => setOpen(false)}>
              <LogIn aria-hidden="true" size={18} />
              Entrar
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
