
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AccountMenu from "./account-menu";

const menuItems = [
  { label: "HOME", href: "/" },
  { label: "CATALOGO", href: "/catalogo" },
  { label: "CREA RICETTA", href: "/recipe-creator" },
  { label: "LE MIE RICETTE", href: "/mie-ricette" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#d8d0c2] bg-[#F4F0E7]">
      <div className="mx-auto flex min-h-[82px] max-w-7xl items-center justify-between px-5 md:px-8">

        <Link
          href="/"
          className="flex shrink-0 items-center"
          onClick={() => setMobileOpen(false)}
        >
          <img
            src="/passeri-logo.png"
            alt="Passeri Tartufi"
            className="h-12 w-auto object-contain"
          />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`border-b-2 py-2 text-[11px] font-semibold tracking-[0.13em] transition-colors ${
                isActive(item.href)
                  ? "border-[#B49A62] text-[#B49A62]"
                  : "border-transparent text-[#191919] hover:text-[#B49A62]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:block">
          <AccountMenu />
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Apri menu"
          aria-expanded={mobileOpen}
          className="text-2xl text-[#191919] lg:hidden"
        >
          {mobileOpen ? "✕" : "☰"}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#d8d0c2] bg-[#F4F0E7] px-5 py-5 lg:hidden">
          <nav className="flex flex-col gap-4">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`border-b border-[#e3dccf] pb-3 text-xs font-semibold tracking-[0.13em] ${
                  isActive(item.href)
                    ? "text-[#B49A62]"
                    : "text-[#191919]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="pt-5">
            <AccountMenu />
          </div>
        </div>
      )}
    </header>
  );
}
