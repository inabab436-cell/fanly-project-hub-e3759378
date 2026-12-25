import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Monogram } from "@/components/Monogram";
import { LangToggle, Screen, Wordmark, primaryButton } from "@/components/Screen";
import { ARTISTS } from "@/lib/artists";
import { chooseFavorite, toggleExtraArtist, useFanly } from "@/lib/fanly-store";
import { artistName, useT } from "@/lib/i18n";
import { MAX_EXTRAS } from "@/lib/selection";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pick")({
  head: () => ({
    meta: [
      { title: "اختر فنانتك — Fanly" },
      { name: "description", content: "اختر فنانتك المفضلة لنوصلك بمعجب يحبّها مثلك." },
      { property: "og:title", content: "اختر فنانتك — Fanly" },
      { property: "og:description", content: "اختر فنانتك المفضلة لنوصلك بمعجب يحبّها مثلك." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Pick,
});

function Pick() {
  const { favorite, extras } = useFanly();
  const { lang, t } = useT();
  const extrasFull = extras.length >= MAX_EXTRAS;

  return (
    <Screen>
      <header className="flex items-center justify-between px-6 pt-safe">
        <Wordmark />
        <LangToggle />
      </header>

      <main className="flex-1 px-6 pb-36 pt-8">
        <h1 className="font-display text-[1.375rem] font-bold leading-snug">{t.pickTitle}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{t.pickHint}</p>

        <div role="radiogroup" aria-label={t.favoriteLabel} className="mt-7 grid grid-cols-2 gap-3">
          {ARTISTS.map((artist) => {
            const selected = favorite === artist.id;
            return (
              <button
                key={artist.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => chooseFavorite(artist.id)}
                className={cn(
                  "relative overflow-hidden rounded-[1.75rem] outline-hidden ring-1 ring-border transition focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]",
                  selected && "ring-2 ring-primary",
                  favorite && !selected && "opacity-60",
                )}
              >
                <Monogram artist={artist} className="flex aspect-square w-full rounded-none text-5xl" />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-background/95 via-background/55 to-transparent px-3.5 pb-3 pt-12 text-start text-sm font-medium">
                  {artistName(artist, lang)}
                </span>
                {selected ? (
                  <span className="absolute end-2.5 top-2.5 flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-4" strokeWidth={2.5} />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {favorite ? (
          <section className="mt-8 rounded-3xl bg-card p-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-base font-bold">{t.otherArtists}</h2>
              <span className="text-xs text-muted-foreground">
                {t.optionalCount(extras.length, MAX_EXTRAS)}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {ARTISTS.filter((a) => a.id !== favorite).map((artist) => {
                const on = extras.includes(artist.id);
                return (
                  <button
                    key={artist.id}
                    type="button"
                    aria-pressed={on}
                    disabled={!on && extrasFull}
                    onClick={() => toggleExtraArtist(artist.id)}
                    className={cn(
                      "inline-flex h-10 items-center gap-2 rounded-full border py-1 ps-1 pe-3.5 text-sm text-foreground/80 transition disabled:opacity-35",
                      on && "border-primary bg-tint text-foreground",
                    )}
                  >
                    <Monogram artist={artist} className="size-8 text-xs" />
                    {artistName(artist, lang)}
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}
      </main>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 bg-linear-to-t from-background from-60% to-transparent">
        <div className="pointer-events-auto mx-auto w-full max-w-[430px] px-6 pt-8 pb-safe">
          {favorite ? (
            <Link to="/waiting" className={primaryButton}>
              {t.findFan}
            </Link>
          ) : (
            <button type="button" disabled className={primaryButton}>
              {t.findFan}
            </button>
          )}
        </div>
      </div>
    </Screen>
  );
}
