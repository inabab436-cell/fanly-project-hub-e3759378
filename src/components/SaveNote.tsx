import { Link } from "@tanstack/react-router";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The gentle suggestion a guest sees: register to keep the friend, or it is gone on exit. */
export function SaveNote({ title, text, className }: { title?: string; text: string; className?: string }) {
  const { t } = useT();
  return (
    <div
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-gold/25 bg-gold/10 py-2.5 ps-4 pe-2.5",
        className,
      )}
    >
      <p className="min-w-0 text-xs leading-relaxed text-foreground/85">
        {title ? <span className="block text-[0.8125rem] font-bold text-gold">{title}</span> : null}
        {text}
      </p>
      <Link
        to="/save"
        className="inline-flex h-9 shrink-0 items-center rounded-xl bg-gold/20 px-3.5 text-xs font-bold text-gold transition active:bg-gold/30"
      >
        {t.register}
      </Link>
    </div>
  );
}
