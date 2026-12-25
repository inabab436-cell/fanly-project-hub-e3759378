import { useEffect, useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowUp, Ban, ChevronRight, Flag } from "lucide-react";
import { toast } from "sonner";
import { Monogram } from "@/components/Monogram";
import { Screen, iconButton, primaryButton } from "@/components/Screen";
import { SaveNote } from "@/components/SaveNote";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { getArtist } from "@/lib/artists";
import { blockChat, openChat, reportChat, sendMessage, useFanly } from "@/lib/fanly-store";
import { artistName, fanAlias, useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/chat/$chatId")({
  head: () => ({
    meta: [
      { title: "دردشة — Fanly" },
      { name: "description", content: "دردشة مع معجب يحبّ فنانتك نفسها." },
      { property: "og:title", content: "دردشة — Fanly" },
      { property: "og:description", content: "دردشة مع معجب يحبّ فنانتك نفسها." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ChatScreen,
});

function ChatScreen() {
  const { chatId } = Route.useParams();
  const { authReady, account, userId, chats, chatsLoaded } = useFanly();
  const { lang, t } = useT();
  const navigate = useNavigate();
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const chat = chats.find((c) => c.id === chatId && !c.blocked);
  const artist = getArtist(chat?.artistId);
  const count = chat?.messages.length ?? 0;

  // Load the history, and catch up whenever the fan comes back to the tab.
  useEffect(() => {
    if (!userId) return;
    const load = () => {
      if (document.visibilityState === "visible") void openChat(chatId).catch(() => undefined);
    };
    load();
    document.addEventListener("visibilitychange", load);
    window.addEventListener("online", load);
    return () => {
      document.removeEventListener("visibilitychange", load);
      window.removeEventListener("online", load);
    };
  }, [chatId, userId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [count]);

  if (!authReady || (userId && !chatsLoaded)) return <Screen>{null}</Screen>;

  if (!chat || !artist) {
    return (
      <Screen className="items-center justify-center gap-6 px-7 text-center">
        <p className="font-display text-lg font-bold">{t.chatMissing}</p>
        <Link to="/chats" className={primaryButton}>
          {t.chats}
        </Link>
      </Screen>
    );
  }

  const alias = fanAlias(chat.alias, t);
  const name = artistName(artist, lang);

  function submit(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setDraft("");
    sendMessage(chatId, text)
      .catch(() => {
        // Give the words back so nothing typed is lost.
        setDraft((current) => current || text);
        toast(t.sendError);
      })
      .finally(() => setSending(false));
  }

  return (
    <Screen className="h-dvh">
      <header className="flex items-center gap-1.5 border-b border-border/60 bg-background/80 px-3 pb-3 pt-safe backdrop-blur-md">
        <Link to="/chats" aria-label={t.backToChats} className={iconButton}>
          <ChevronRight className="size-6 ltr:rotate-180" strokeWidth={1.75} />
        </Link>
        <Monogram artist={artist} className="size-10 text-base" />
        <div className="min-w-0 flex-1 ps-1.5">
          <p className="truncate text-[0.9375rem] font-medium leading-tight">{alias}</p>
          <p className="truncate text-xs text-muted-foreground">{t.fanOf(name)}</p>
        </div>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button type="button" aria-label={t.report} className={iconButton}>
              <Flag className="size-[1.125rem]" strokeWidth={1.75} />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="max-w-[22rem] rounded-3xl border-border bg-card">
            <AlertDialogHeader>
              <AlertDialogTitle className="font-display text-base font-bold">
                {t.reportTitle(alias)}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {chat.reported ? t.reportedBefore : t.reportBody}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="h-11 rounded-full border-border bg-transparent">{t.cancel}</AlertDialogCancel>
              <AlertDialogAction
                className="h-11 rounded-full"
                disabled={chat.reported}
                onClick={() => {
                  reportChat(chatId).then(
                    () => toast(t.reportDone),
                    () => toast(t.actionError),
                  );
                }}
              >
                {t.report}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button type="button" aria-label={t.block} className={iconButton}>
              <Ban className="size-[1.125rem]" strokeWidth={1.75} />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="max-w-[22rem] rounded-3xl border-border bg-card">
            <AlertDialogHeader>
              <AlertDialogTitle className="font-display text-base font-bold">
                {t.blockTitle(alias)}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t.blockBody}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="h-11 rounded-full border-border bg-transparent">{t.cancel}</AlertDialogCancel>
              <AlertDialogAction
                className="h-11 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  blockChat(chatId).then(
                    () => {
                      toast(t.blockDone);
                      void navigate({ to: "/chats", replace: true });
                    },
                    () => toast(t.actionError),
                  );
                }}
              >
                {t.block}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </header>

      {account === "guest" || account === "unfinished" ? (
        <SaveNote className="mx-3 mt-3" title={t.saveFriend} text={t.guestNote} />
      ) : null}

      <main className="flex-1 overflow-y-auto overscroll-contain px-4 py-5">
        <div className="mb-6 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-tint/60 py-1.5 ps-1.5 pe-4 text-[0.8125rem] text-foreground/85">
            <Monogram artist={artist} className="size-6 text-xs" />
            {t.bothLove(name)}
          </span>
        </div>

        <ol className="flex flex-col gap-2">
          {chat.messages.map((m) => (
            <li key={m.id} className={cn("flex", m.from === "me" ? "rtl:justify-start ltr:justify-end" : "rtl:justify-end ltr:justify-start")}>
              <p
                className={cn(
                  "max-w-[78%] whitespace-pre-wrap break-words rounded-[1.375rem] px-4 py-2.5 font-chat text-sm leading-[1.75]",
                  m.from === "me"
                    ? "rounded-br-md bg-primary text-primary-foreground"
                    : "rounded-bl-md bg-card",
                )}
              >
                {m.text}
              </p>
            </li>
          ))}
        </ol>
        <div ref={endRef} />
      </main>

      <form onSubmit={submit} className="flex items-center gap-2 border-t border-border/60 bg-background px-3 pt-3 pb-safe">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label={t.yourMessage}
          placeholder={t.writeMessage}
          autoComplete="off"
          enterKeyHint="send"
          className="h-12 min-w-0 flex-1 rounded-full border border-transparent bg-card px-5 font-chat text-base outline-hidden transition placeholder:text-muted-foreground focus-visible:border-ring"
        />
        <button
          type="submit"
          aria-label={t.send}
          disabled={!draft.trim() || sending}
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition active:scale-95 disabled:opacity-30"
        >
          <ArrowUp className="size-5" strokeWidth={2} />
        </button>
      </form>
    </Screen>
  );
}
