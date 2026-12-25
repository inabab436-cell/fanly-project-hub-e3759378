import { createFileRoute, Link } from "@tanstack/react-router";
import { LogIn, LogOut, Share } from "lucide-react";
import { toast } from "sonner";
import { Monogram } from "@/components/Monogram";
import { LangToggle, Screen, Wordmark, iconButton, primaryButton } from "@/components/Screen";
import { SaveNote } from "@/components/SaveNote";
import { getArtist } from "@/lib/artists";
import { signOut, useFanly } from "@/lib/fanly-store";
import { artistName, fanAlias, useT } from "@/lib/i18n";

export const Route = createFileRoute("/chats")({
  head: () => ({
    meta: [
      { title: "الدردشات — Fanly" },
      { name: "description", content: "كل دردشاتك مع المعجبين في مكان واحد." },
      { property: "og:title", content: "الدردشات — Fanly" },
      { property: "og:description", content: "كل دردشاتك مع المعجبين في مكان واحد." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Chats,
});


function Chats() {
  const { ready, authReady, account, favorite, chats, chatsLoaded } = useFanly();
  const { lang, t } = useT();
  const visible = chats.filter((c) => !c.blocked);
  const settled = ready && authReady && (account === "none" || chatsLoaded);
  const timeFormat = new Intl.DateTimeFormat(t.timeLocale, { hour: "numeric", minute: "2-digit" });

  return (
    <Screen>
      <header className="flex items-center justify-between px-6 pt-safe">
        <Wordmark />
        <div className="flex items-center gap-2">
          <LangToggle />
          {account === "saved" ? (
            <button
              type="button"
              aria-label={t.signOut}
              className={iconButton}
              onClick={() => {
                signOut().catch(() => toast(t.actionError));
              }}
            >
              <LogOut className="size-[1.125rem] rtl:rotate-180" strokeWidth={1.75} />
            </button>
          ) : authReady ? (
            <Link to="/auth" aria-label={t.signIn} className={iconButton}>
              <LogIn className="size-[1.125rem] rtl:rotate-180" strokeWidth={1.75} />
            </Link>
          ) : null}
          <Link
            to="/share"
            aria-label={t.shareCard}
            className={iconButton}
          >
            <Share className="size-[1.125rem]" strokeWidth={1.75} />
          </Link>
        </div>
      </header>

      <main className="flex-1 px-6 pb-36 pt-8">
        <h1 className="font-display text-[1.375rem] font-bold leading-snug">{t.chats}</h1>

        {visible.length > 0 && (account === "guest" || account === "unfinished") ? (
          <SaveNote className="mt-5" text={t.guestNoteList} />
        ) : null}

        {!settled ? null : visible.length === 0 ? (
          <p className="mt-6 rounded-3xl border border-dashed px-6 py-14 text-center text-sm leading-loose text-muted-foreground">
            {t.noChats1}
            <br />
            {t.noChats2}
          </p>
        ) : (
          <ul className="mt-6 flex flex-col gap-2.5">
            {visible.map((chat) => {
              const artist = getArtist(chat.artistId);
              if (!artist) return null;
              const last = chat.last;
              return (
                <li key={chat.id}>
                  <Link
                    to="/chat/$chatId"
                    params={{ chatId: chat.id }}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 rounded-3xl bg-card p-3.5 transition active:scale-[0.99] active:bg-secondary"
                  >
                    <Monogram artist={artist} className="size-12 text-lg" />
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-[0.9375rem] font-medium">{fanAlias(chat.alias, t)}</span>
                        <span className="shrink-0 rounded-full bg-tint px-2 py-0.5 text-[0.6875rem] text-foreground/80">
                          {artistName(artist, lang)}
                        </span>
                      </span>
                      <span className="mt-1 block truncate text-sm text-muted-foreground">
                        {last ? (last.mine ? t.youPrefix(last.text) : last.text) : t.noMessages}
                      </span>
                    </span>
                    <span dir="ltr" className="self-start pe-1 pt-1.5 text-xs tabular-nums text-muted-foreground">
                      {timeFormat.format(last?.at ?? chat.createdAt)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </main>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 bg-linear-to-t from-background from-60% to-transparent">
        <div className="pointer-events-auto mx-auto w-full max-w-[430px] px-6 pt-8 pb-safe">
          {favorite ? (
            <Link to="/waiting" className={primaryButton}>
              {t.newChat}
            </Link>
          ) : (
            <Link to="/pick" className={primaryButton}>
              {t.newChat}
            </Link>
          )}
        </div>
      </div>
    </Screen>
  );
}
