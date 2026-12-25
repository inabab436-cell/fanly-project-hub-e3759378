import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Languages } from "lucide-react";
import { setLang, useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Phone-width page frame shared by every screen. */
export function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto flex min-h-dvh w-full max-w-[430px] flex-col", className)}>
      {children}
    </div>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      dir="ltr"
      className={cn(
        "inline-flex items-center gap-2 font-display text-base font-bold tracking-tight text-foreground",
        className,
      )}
    >
      <span aria-hidden="true" className="size-2.5 rounded-full bg-brand" />
      Fanly
    </Link>
  );
}

/** Switches the whole app between Arabic and English. */
export function LangToggle({ className }: { className?: string }) {
  const { lang, t } = useT();
  const next = lang === "ar" ? "en" : "ar";
  return (
    <button
      type="button"
      lang={next}
      onClick={() => setLang(next)}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-xl border bg-card/60 px-3 text-xs text-foreground/80 transition active:bg-card",
        className,
      )}
    >
      <Languages aria-hidden="true" className="size-3.5 text-rose" strokeWidth={1.75} />
      {t.switchTo}
    </button>
  );
}

/** Main action: the one gradient pill on a screen. */
export const primaryButton =
  "inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 text-base font-bold text-primary-foreground shadow-glow transition active:scale-[0.98] disabled:bg-none disabled:bg-secondary disabled:font-medium disabled:text-muted-foreground disabled:shadow-none disabled:active:scale-100";

/** Secondary action: a soft-cornered outlined button that stays in the background. */
export const quietButton =
  "inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-halo/40 bg-card px-7 text-sm font-medium text-foreground/90 transition active:scale-[0.98] active:bg-secondary disabled:opacity-50";

/** Small tool: a rounded square holding one icon. */
export const iconButton =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-xl border bg-card text-foreground/80 transition active:bg-secondary";
