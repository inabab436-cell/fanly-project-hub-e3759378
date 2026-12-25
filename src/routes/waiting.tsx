import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Monogram } from "@/components/Monogram";
import { Screen, quietButton } from "@/components/Screen";
import { getArtist } from "@/lib/artists";
import { startChat, useFanly } from "@/lib/fanly-store";
import { artistName, useT } from "@/lib/i18n";

export const Route = createFileRoute("/waiting")({
  head: () => ({
    meta: [
      { title: "نبحث عن معجب — Fanly" },
      { name: "description", content: "لحظات ونوصلك بمعجب يحبّ فنانتك نفسها." },
      { property: "og:title", content: "نبحث عن معجب — Fanly" },
      { property: "og:description", content: "لحظات ونوصلك بمعجب يحبّ فنانتك نفسها." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Waiting,
});

/** Demo timing: a pretend fan is found after this many seconds. */
const MATCH_AFTER = 6;
const MATCH_AFTER_WIDE = 2;

function Waiting() {
  const { ready, favorite, extras } = useFanly();
  const { lang, t } = useT();
  const navigate = useNavigate();
  const [elapsed, setElapsed] = useState(0);
  const [wide, setWide] = useState(false);
  const [lineIndex, setLineIndex] = useState<number | null>(null);
  const matchAt = useRef(MATCH_AFTER);
  const done = useRef(false);

  useEffect(() => {
    setLineIndex(Math.floor(Math.random() * 4));
    const timer = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!ready || done.current) return;
    if (!favorite) {
      done.current = true;
      void navigate({ to: "/pick", replace: true });
      return;
    }
    if (elapsed < matchAt.current) return;
    done.current = true;
    const pool = wide ? [favorite, ...extras] : [favorite];
    const artistId = pool[Math.floor(Math.random() * pool.length)] ?? favorite;
    const chatId = startChat(artistId);
    void navigate({ to: "/chat/$chatId", params: { chatId }, replace: true });
  }, [ready, favorite, extras, elapsed, wide, navigate]);

  const artist = getArtist(favorite);
  const name = artist ? artistName(artist, lang) : null;
  const extraNames = extras.flatMap((id) => {
    const extra = getArtist(id);
    return extra ? [artistName(extra, lang)] : [];
  });
  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  function widen() {
    setWide(true);
    matchAt.current = Math.min(matchAt.current, elapsed + MATCH_AFTER_WIDE);
  }

  return (
      <Screen className="px-7 pt-safe pb-safe">
        <main className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="relative flex size-64 items-center justify-center">
            <span className="absolute inset-6 rounded-full border border-border/70" />
            <span className="absolute inset-14 rounded-full border border-border" />
            <span className="animate-ripple absolute inset-0 rounded-full border border-halo" />
            <span className="animate-ripple absolute inset-0 rounded-full border border-halo [animation-delay:1.6s]" />
            {artist ? (
              <Monogram
                artist={artist}
                priority
                className="size-28 text-4xl shadow-soft ring-4 ring-background"
              />
            ) : null}
          </div>

          <p
            dir="ltr"
            role="timer"
            aria-label={t.waitingTime}
            className="mt-4 font-display text-[2rem] font-light tabular-nums tracking-tight text-foreground/90"
          >
            {mm}:{ss}
          </p>

          <p className="mt-6 min-h-14 max-w-[18rem] text-base leading-relaxed text-foreground/85">
            {lineIndex === null ? null : t.waitingLines[lineIndex]}
          </p>

          <p className="mt-3 rounded-full bg-card px-4 py-1.5 text-xs text-muted-foreground empty:hidden">
            {wide && extraNames.length > 0
              ? t.searchIncludes([name, ...extraNames].join(t.listSeparator))
              : name
                ? t.searchingAmong(name)
                : null}
          </p>
        </main>

        <div className="flex flex-col items-center gap-2 pb-4">
          {extras.length > 0 ? (
            <button
              type="button"
              onClick={widen}
              disabled={wide}
              className={quietButton}
            >
              {t.widen}
            </button>
          ) : (
            <Link
              to="/pick"
              className={quietButton}
            >
              {t.widen}
            </Link>
          )}
          <p className="text-xs text-muted-foreground">
            {extras.length > 0 ? t.widenWithExtras : t.widenAddExtras}
          </p>
          <Link to="/chats" className="mt-2 py-2 text-sm text-muted-foreground">
            {t.cancel}
          </Link>
        </div>
      </Screen>
  );
}
