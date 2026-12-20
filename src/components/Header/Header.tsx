import { ShieldCheck } from "lucide-react";
import { APP_NAME, APP_TAGLINE, PRIVACY_BADGE_TEXT } from "@/lib/constants";

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-base shadow-xs">
            P
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">
              {APP_NAME}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">{APP_TAGLINE}</p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{PRIVACY_BADGE_TEXT}</span>
        </div>
      </div>
    </header>
  );
}
