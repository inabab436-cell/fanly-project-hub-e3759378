import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Heart, MessageCircle, Search, Sparkles } from "lucide-react";
import { Monogram } from "@/components/Monogram";
import { LangToggle, Screen, Wordmark, primaryButton } from "@/components/Screen";
import { ARTISTS, getArtist } from "@/lib/artists";
import { useFanly } from "@/lib/fanly-store";
import { useT } from "@/lib/i18n";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fanly — دردشة المعجبين" },
      { name: "description", content: "اختر فنانتك ودردش مع معجب يحبّها مثلك." },
      { property: "og:title", content: "Fanly — دردشة المعجبين" },
      { property: "og:description", content: "اختر فنانتك ودردش مع معجب يحبّها مثلك." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

/** The portraits the home screen leads with. */
const HERO_IDS = ["nancy", "elissa", "sherine"] as const;
/** The small row of faces above the start button. */
const STACK_IDS = ["angham", "ahlam", "najwa", "haifa", "nawal"] as const;

const STEP_STYLES = [
  { Icon: Heart, shape: "rounded-2xl", tone: "bg-rose/15 text-rose" },
  { Icon: Search, shape: "rounded-full", tone: "bg-gold/15 text-gold" },
  { Icon: MessageCircle, shape: "rounded-2xl rounded-es-md", tone: "bg-primary/15 text-primary" },
] as const;

function Index() {
  const { chats, authReady, account } = useFanly();
  const { t } = useT();
  const hasChats = chats.some((c) => !c.blocked);
  const [side1, center, side2] = HERO_IDS.map((id) => getArtist(id));

  return (
    <Screen className="px-6 pt-safe pb-safe">
      <header className="flex items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-2">
          {hasChats ? (
            <Link
              to="/chats"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary/15 px-3 text-xs font-medium text-primary transition active:bg-primary/25"
            >
              <MessageCircle aria-hidden="true" className="size-3.5" strokeWidth={2} />
              {t.chats}
            </Link>
          ) : authReady && account === "none" ? (
            <Link
              to="/auth"
              className="inline-flex h-9 items-center rounded-xl px-2 text-xs text-muted-foreground transition active:text-foreground"
            >
              {t.signIn}
            </Link>
          ) : null}
          <LangToggle />
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center py-6 text-center">
        {/* One artist in the middle, a fan on each side. */}
        <div
          role="img"
          aria-label={t.matchLabel}
          className="relative flex size-56 items-center justify-center"
        >
          <span className="absolute inset-4 rounded-full bg-brand opacity-25 blur-3xl" />
          <span className="absolute inset-0 rounded-full border border-dashed border-halo/30" />
          <span className="absolute inset-8 rounded-full border border-rose/25" />
          {side1 ? (
            <Monogram artist={side1} className="-me-6 size-[4.5rem] text-2xl opacity-80" />
          ) : null}
          {center ? (
            <span className="ring-brand z-10 rounded-full shadow-glow">
              <Monogram
                artist={center}
                priority
                className="size-28 border-[3px] border-background text-5xl"
              />
            </span>
          ) : null}
          {side2 ? (
            <Monogram artist={side2} className="-ms-6 size-[4.5rem] text-2xl opacity-80" />
          ) : null}

          <span className="animate-float absolute end-3 top-5 z-20 flex size-10 items-center justify-center rounded-2xl rounded-ee-md bg-rose text-primary-foreground shadow-soft">
            <Heart className="size-[1.125rem] fill-current" strokeWidth={0} />
          </span>
          <span className="animate-float absolute bottom-6 start-2 z-20 flex h-9 items-center gap-1 rounded-2xl rounded-es-md bg-card px-3 shadow-soft ring-1 ring-border [animation-delay:-2.5s]">
            <span className="animate-dot size-1.5 rounded-full bg-gold" />
            <span className="animate-dot size-1.5 rounded-full bg-gold [animation-delay:0.2s]" />
            <span className="animate-dot size-1.5 rounded-full bg-gold [animation-delay:0.4s]" />
          </span>
        </div>

        <p className="mt-7 inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-gold">
          <Sparkles aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
          {t.homeEyebrow}
        </p>
        <h1 className="mt-4 max-w-[19rem] font-display text-[1.5rem] font-extrabold leading-[1.6]">
          {t.homeTitle}
          <span className="text-brand block text-[1.1875rem] font-bold">{t.homeTitleAccent}</span>
        </h1>

        <ol className="mt-7 grid w-full grid-cols-3 gap-2.5">
          {STEP_STYLES.map(({ Icon, shape, tone }, i) => (
            <li
              key={i}
              className="flex flex-col items-center gap-2.5 rounded-3xl border bg-card/70 px-2 py-3.5"
            >
              <span className={`flex size-10 items-center justify-center ${shape} ${tone}`}>
                <Icon aria-hidden="true" className="size-[1.125rem]" strokeWidth={1.9} />
              </span>
              <span className="text-[0.75rem] leading-snug text-foreground/85">
                {t.homeSteps[i]}
              </span>
            </li>
          ))}
        </ol>
      </main>

      <div className="pb-4">
        <div className="mb-4 flex items-center justify-center gap-3">
          <div aria-hidden="true" className="flex">
            {STACK_IDS.map((id) => {
              const artist = getArtist(id);
              return artist ? (
                <Monogram
                  key={id}
                  artist={artist}
                  className="-ms-2.5 size-8 text-xs ring-2 ring-background first:ms-0"
                />
              ) : null;
            })}
          </div>
          <p className="text-xs text-muted-foreground">{t.homeArtists(ARTISTS.length)}</p>
        </div>
        <Link to="/pick" className={`${primaryButton} relative`}>
          {t.start}
          <span className="absolute end-2 flex size-10 items-center justify-center rounded-full bg-primary-foreground/15">
            <ArrowLeft aria-hidden="true" className="size-5 ltr:rotate-180" strokeWidth={2.25} />
          </span>
        </Link>
      </div>
    </Screen>
  );
}
