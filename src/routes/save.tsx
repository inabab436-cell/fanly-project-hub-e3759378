import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { LangToggle, Screen, Wordmark, primaryButton } from "@/components/Screen";
import { saveEmail, savePassword, useFanly } from "@/lib/fanly-store";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/save")({
  head: () => ({
    meta: [
      { title: "احفظ دردشاتك — Fanly" },
      { name: "description", content: "سجّل لتبقى دردشاتك معك على أي جهاز." },
      { property: "og:title", content: "احفظ دردشاتك — Fanly" },
      { property: "og:description", content: "سجّل لتبقى دردشاتك معك على أي جهاز." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Save,
});

const fieldClass =
  "h-13 w-full rounded-2xl border border-transparent bg-card px-5 text-base outline-hidden transition placeholder:text-muted-foreground focus-visible:border-ring";

const MIN_PASSWORD = 8;

function Save() {
  const { authReady, account } = useFanly();
  const { t } = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function submitEmail(e: FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!value || busy) return;
    setBusy(true);
    saveEmail(value)
      .then((result) => {
        if (result === "pending") setSentTo(value);
      })
      .catch(() => toast(t.authError))
      .finally(() => setBusy(false));
  }

  function submitPassword(e: FormEvent) {
    e.preventDefault();
    if (password.length < MIN_PASSWORD || busy) return;
    setBusy(true);
    savePassword(password)
      .then(() => toast(t.savedDone))
      .catch(() => toast(t.authError))
      .finally(() => setBusy(false));
  }

  return (
    <Screen className="px-6 pt-safe pb-safe">
      <header className="flex items-center justify-between">
        <Wordmark />
        <LangToggle />
      </header>

      <main className="flex flex-1 flex-col justify-center py-8">
        {!authReady ? null : account === "saved" ? (
          <>
            <h1 className="font-display text-[1.375rem] font-bold leading-snug">{t.savedTitle}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.savedBody}</p>
            <Link to="/chats" className={`${primaryButton} mt-8`}>
              {t.chats}
            </Link>
          </>
        ) : account === "unfinished" ? (
          <form onSubmit={submitPassword}>
            <h1 className="font-display text-[1.375rem] font-bold leading-snug">{t.choosePassword}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.choosePasswordBody}</p>
            <label className="mt-7 block">
              <span className="mb-2 block text-xs text-muted-foreground">{t.password}</span>
              <input
                type="password"
                dir="ltr"
                autoComplete="new-password"
                minLength={MIN_PASSWORD}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={fieldClass}
              />
              <span className="mt-2 block text-xs text-muted-foreground">{t.passwordHint}</span>
            </label>
            <button type="submit" disabled={busy || password.length < MIN_PASSWORD} className={`${primaryButton} mt-7`}>
              {t.continueLabel}
            </button>
          </form>
        ) : account === "none" ? (
          <>
            <h1 className="font-display text-[1.375rem] font-bold leading-snug">{t.saveTitle}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.nothingToSave}</p>
            <Link to="/pick" className={`${primaryButton} mt-8`}>
              {t.start}
            </Link>
            <Link to="/auth" className="mt-4 py-2 text-center text-sm text-muted-foreground">
              {t.signIn}
            </Link>
          </>
        ) : sentTo ? (
          <>
            <h1 className="font-display text-[1.375rem] font-bold leading-snug">{t.saveTitle}</h1>
            <p role="status" className="mt-4 rounded-3xl bg-card px-5 py-5 text-sm leading-loose text-foreground/90">
              {t.linkSent(sentTo)}
            </p>
            <Link to="/chats" className="mt-6 py-2 text-center text-sm text-muted-foreground">
              {t.backToChats}
            </Link>
          </>
        ) : (
          <form onSubmit={submitEmail}>
            <h1 className="font-display text-[1.375rem] font-bold leading-snug">{t.saveTitle}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.saveBody}</p>
            <label className="mt-7 block">
              <span className="mb-2 block text-xs text-muted-foreground">{t.email}</span>
              <input
                type="email"
                dir="ltr"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldClass}
              />
            </label>
            <button type="submit" disabled={busy || !email.trim()} className={`${primaryButton} mt-7`}>
              {t.continueLabel}
            </button>
            <Link to="/chats" className="mt-4 block py-2 text-center text-sm text-muted-foreground">
              {t.cancel}
            </Link>
          </form>
        )}
      </main>
    </Screen>
  );
}
