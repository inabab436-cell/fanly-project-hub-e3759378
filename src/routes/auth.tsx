import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { LangToggle, Screen, Wordmark, primaryButton } from "@/components/Screen";
import { signIn } from "@/lib/fanly-store";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "تسجيل الدخول — Fanly" },
      { name: "description", content: "ادخل لتجد دردشاتك المحفوظة على Fanly." },
      { property: "og:title", content: "تسجيل الدخول — Fanly" },
      { property: "og:description", content: "ادخل لتجد دردشاتك المحفوظة على Fanly." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Auth,
});

const fieldClass =
  "h-13 w-full rounded-2xl border border-transparent bg-card px-5 text-base outline-hidden transition placeholder:text-muted-foreground focus-visible:border-ring";

function Auth() {
  const { t } = useT();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    signIn(email.trim(), password)
      .then(() => navigate({ to: "/chats", replace: true }))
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
        <form onSubmit={submit}>
          <h1 className="font-display text-[1.375rem] font-bold leading-snug">{t.signInTitle}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.signInBody}</p>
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
          <label className="mt-4 block">
            <span className="mb-2 block text-xs text-muted-foreground">{t.password}</span>
            <input
              type="password"
              dir="ltr"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={fieldClass}
            />
          </label>
          <button type="submit" disabled={busy || !email.trim() || !password} className={`${primaryButton} mt-7`}>
            {t.signIn}
          </button>
          <Link to="/" className="mt-4 block py-2 text-center text-sm text-muted-foreground">
            {t.cancel}
          </Link>
        </form>
      </main>
    </Screen>
  );
}
