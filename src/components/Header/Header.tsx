import type { JSX } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { APP_NAME, APP_TAGLINE, PRIVACY_BADGE_TEXT } from "@/lib/constants";
import { PRESET_PAGES } from "@/lib/seo";

export interface HeaderProps {
  activeSlug?: string;
}

export function Header({ activeSlug }: HeaderProps): JSX.Element {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-base shadow-xs">
            F
          </div>
          <div>
            <span className="block text-lg font-bold tracking-tight text-slate-900 leading-none group-hover:text-indigo-700 transition-colors">
              {APP_NAME}
            </span>
            <p className="text-xs text-slate-500 mt-0.5">{APP_TAGLINE}</p>
          </div>
        </Link>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{PRIVACY_BADGE_TEXT}</span>
        </div>
      </div>

      <nav
        aria-label="Portal presets"
        className="border-t border-slate-100 bg-slate-50/70"
      >
        <div className="mx-auto flex max-w-6xl items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6 text-xs">
          <Link
            href="/"
            className={`shrink-0 rounded-md px-2.5 py-1 font-medium transition-colors ${
              !activeSlug
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-white hover:text-slate-900"
            }`}
          >
            All Tools
          </Link>
          {PRESET_PAGES.map((page) => {
            const isActive = activeSlug === page.slug;
            return (
              <Link
                key={page.slug}
                href={`/${page.slug}`}
                className={`shrink-0 rounded-md px-2.5 py-1 font-medium transition-colors ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-white hover:text-slate-900"
                }`}
              >
                {page.navLabel}
              </Link>
            );
          })}
          <Link
            href="/about"
            className={`ml-auto shrink-0 rounded-md px-2.5 py-1 font-medium transition-colors ${
              activeSlug === "about"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-white hover:text-slate-900"
            }`}
          >
            About &amp; FAQ
          </Link>
        </div>
      </nav>
    </header>
  );
}
