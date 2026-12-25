// The app's single data layer. Chats, messages, matching, block and report live in the
// database behind per-user access rules; only the artist choice stays on the device.
import { useSyncExternalStore } from "react";
import type { RealtimeChannel, Session } from "@supabase/supabase-js";
import {
  setFavorite as applyFavorite,
  toggleExtra as applyExtra,
  type Selection,
} from "./selection";
import { forgetSession, getSupabase, keepSession } from "./supabase-browser";

export type Message = { id: string; from: "me" | "them"; text: string; at: number };

export type Chat = {
  id: string;
  artistId: string;
  /** The other fan's number, e.g. "482". */
  alias: string;
  createdAt: number;
  blocked: boolean;
  reported: boolean;
  /** Latest message, for the inbox. */
  last: { text: string; mine: boolean; at: number } | null;
  /** Full history once the chat has been opened. */
  messages: Message[];
  loaded: boolean;
};

/**
 * none: not signed in. guest: chatting without an account (gone when they leave).
 * unfinished: email confirmed, password not chosen yet. saved: a full account.
 */
export type Account = "none" | "guest" | "unfinished" | "saved";

type State = Selection & {
  /** The artist choice has been read from the device. */
  ready: boolean;
  /** We know whether this fan is signed in. */
  authReady: boolean;
  account: Account;
  email: string | null;
  userId: string | null;
  chats: Chat[];
  chatsLoaded: boolean;
};

const KEY = "fanly:v2";
const INITIAL: State = {
  ready: false,
  authReady: false,
  account: "none",
  email: null,
  userId: null,
  favorite: null,
  extras: [],
  chats: [],
  chatsLoaded: false,
};

let state: State = INITIAL;
let started = false;
let inbox: RealtimeChannel | null = null;
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function saveSelection() {
  try {
    const { favorite, extras } = state;
    localStorage.setItem(KEY, JSON.stringify({ favorite, extras }));
  } catch {
    // Storage unavailable: keep working in memory.
  }
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  let saved: Partial<Selection> = {};
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) saved = JSON.parse(raw) as Partial<Selection>;
  } catch {
    saved = {};
  }
  state = {
    ...state,
    ready: true,
    favorite: typeof saved.favorite === "string" ? saved.favorite : null,
    extras: Array.isArray(saved.extras) ? saved.extras : [],
  };

  getSupabase()
    .then((sb) => {
      sb.auth.onAuthStateChange((_event, session) => {
        // Never call Supabase from inside this callback; defer to the next tick.
        setTimeout(() => applySession(session), 0);
      });
    })
    .catch(() => set({ authReady: true }));
}

function accountOf(session: Session | null): Account {
  if (!session) return "none";
  const user = session.user;
  if (user.is_anonymous) return "guest";
  return user.user_metadata["fanly_saved"] === true ? "saved" : "unfinished";
}

function applySession(session: Session | null) {
  const userId = session?.user.id ?? null;
  const changed = userId !== state.userId;
  set({
    authReady: true,
    userId,
    account: accountOf(session),
    email: session?.user.email ?? null,
    ...(changed ? { chats: [], chatsLoaded: false } : {}),
  });
  if (!changed) return;
  void stopInbox().then(() => {
    if (!userId) return;
    void loadChats();
    void startInbox();
  });
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useFanly(): State {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL,
  );
}

// ------------------------------------------------------------ artist choice

export function chooseFavorite(id: string) {
  set(applyFavorite(state, id));
  saveSelection();
}

export function toggleExtraArtist(id: string) {
  set(applyExtra(state, id));
  saveSelection();
}

// ------------------------------------------------------------ chats

type ChatRow = {
  chat_id: string;
  artist_id: string;
  created_at: string;
  peer_alias: number;
  last_body: string | null;
  last_mine: boolean | null;
  last_at: string | null;
  blocked: boolean;
  reported: boolean;
};

type MessageRow = { id: string; chat_id: string; sender_id: string; body: string; created_at: string };

function toMessage(row: MessageRow): Message {
  return {
    id: row.id,
    from: row.sender_id === state.userId ? "me" : "them",
    text: row.body,
    at: Date.parse(row.created_at),
  };
}

export async function loadChats(): Promise<void> {
  const userId = state.userId;
  if (!userId) return;
  const sb = await getSupabase();
  const { data, error } = await sb.rpc("my_chats");
  if (error) throw new Error("load_failed");
  if (state.userId !== userId) return;
  const rows = (data ?? []) as ChatRow[];
  const previous = new Map(state.chats.map((c) => [c.id, c]));
  set({
    chatsLoaded: true,
    chats: rows.map((row) => {
      const old = previous.get(row.chat_id);
      return {
        id: row.chat_id,
        artistId: row.artist_id,
        alias: String(row.peer_alias),
        createdAt: Date.parse(row.created_at),
        blocked: row.blocked,
        reported: row.reported,
        last:
          row.last_body !== null && row.last_at !== null
            ? { text: row.last_body, mine: row.last_mine === true, at: Date.parse(row.last_at) }
            : null,
        messages: old?.messages ?? [],
        loaded: old?.loaded ?? false,
      };
    }),
  });
}

function updateChat(id: string, change: (chat: Chat) => Chat) {
  set({ chats: state.chats.map((c) => (c.id === id ? change(c) : c)) });
}

/** Adds a message once, whether it arrives from our own send or from Realtime. */
function addMessage(row: MessageRow) {
  const chat = state.chats.find((c) => c.id === row.chat_id);
  if (!chat) {
    void loadChats().catch(() => undefined);
    return;
  }
  const message = toMessage(row);
  updateChat(row.chat_id, (c) => {
    const known = c.messages.some((m) => m.id === message.id);
    const isLatest = !c.last || message.at >= c.last.at;
    return {
      ...c,
      messages: known || !c.loaded ? c.messages : [...c.messages, message].sort((a, b) => a.at - b.at),
      last: isLatest ? { text: message.text, mine: message.from === "me", at: message.at } : c.last,
    };
  });
  // Newest conversation first.
  const sorted = [...state.chats].sort(
    (a, b) => (b.last?.at ?? b.createdAt) - (a.last?.at ?? a.createdAt),
  );
  set({ chats: sorted });
}

/** One live subscription for every chat this fan belongs to; the database filters it. */
async function startInbox() {
  const sb = await getSupabase();
  if (inbox || !state.userId) return;
  inbox = sb
    .channel(`fanly-inbox-${state.userId}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) => {
      addMessage(payload.new as MessageRow);
    })
    .subscribe();
}

async function stopInbox() {
  if (!inbox) return;
  const channel = inbox;
  inbox = null;
  const sb = await getSupabase();
  await sb.removeChannel(channel);
}

/** Loads a chat's history. Safe to call again: it also catches up after a lost connection. */
export async function openChat(chatId: string): Promise<void> {
  if (!state.userId) return;
  if (!state.chats.some((c) => c.id === chatId)) await loadChats();
  if (!state.chats.some((c) => c.id === chatId)) return;
  const sb = await getSupabase();
  const { data, error } = await sb
    .from("messages")
    .select("id, chat_id, sender_id, body, created_at")
    .eq("chat_id", chatId)
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error("load_failed");
  const rows = ((data ?? []) as MessageRow[]).reverse();
  updateChat(chatId, (c) => ({ ...c, loaded: true, messages: rows.map(toMessage) }));
}

export async function sendMessage(chatId: string, text: string): Promise<void> {
  const body = text.trim();
  if (!body) return;
  const sb = await getSupabase();
  const { data, error } = await sb.rpc("send_message", { p_chat_id: chatId, p_body: body });
  if (error || !data) throw new Error("send_failed");
  addMessage(data as MessageRow);
}

export async function reportChat(id: string): Promise<void> {
  const sb = await getSupabase();
  const { error } = await sb.rpc("report_peer", { p_chat_id: id });
  if (error) throw new Error("report_failed");
  updateChat(id, (c) => ({ ...c, reported: true }));
}

export async function blockChat(id: string): Promise<void> {
  const sb = await getSupabase();
  const { error } = await sb.rpc("block_peer", { p_chat_id: id });
  if (error) throw new Error("block_failed");
  updateChat(id, (c) => ({ ...c, blocked: true }));
}

// ------------------------------------------------------------ matching

/** Guests get a session quietly the first time they look for a fan. */
async function ensureSession(): Promise<void> {
  const sb = await getSupabase();
  const { data } = await sb.auth.getSession();
  if (data.session) return;
  const { error } = await sb.auth.signInAnonymously();
  if (error) throw new Error("guest_failed");
}

/** Ask once for a partner; returns the chat id when paired, null while still waiting. */
export async function findMatch(artistIds: string[]): Promise<string | null> {
  await ensureSession();
  const sb = await getSupabase();
  const { data, error } = await sb.rpc("find_match", { p_artist_ids: artistIds });
  if (error) throw new Error("match_failed");
  const chatId = typeof data === "string" ? data : null;
  if (chatId) await loadChats();
  return chatId;
}

export async function cancelMatch(): Promise<void> {
  if (!state.userId) return;
  const sb = await getSupabase();
  await sb.rpc("cancel_match");
}

// ------------------------------------------------------------ account

/**
 * Step 1 of saving: attach an email to the guest. Returns "confirmed" when the
 * email is usable at once, or "pending" when a confirmation link was sent.
 */
export async function saveEmail(email: string): Promise<"confirmed" | "pending"> {
  const sb = await getSupabase();
  const { data, error } = await sb.auth.updateUser(
    { email },
    { emailRedirectTo: `${window.location.origin}/save` },
  );
  if (error) throw new Error("save_failed");
  // Keep the session from now on, so the confirmation link opens the same fan.
  keepSession();
  return data.user.email === email && !data.user.is_anonymous ? "confirmed" : "pending";
}

/** Step 2 of saving: choose the password that opens the account on any device. */
export async function savePassword(password: string): Promise<void> {
  const sb = await getSupabase();
  const { data, error } = await sb.auth.updateUser({ password, data: { fanly_saved: true } });
  if (error) throw new Error("save_failed");
  keepSession();
  set({ account: "saved", email: data.user.email ?? state.email });
}

export async function signIn(email: string, password: string): Promise<void> {
  const sb = await getSupabase();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw new Error("sign_in_failed");
  keepSession();
  // An account that can sign in with a password is a saved one.
  if (data.user.user_metadata["fanly_saved"] !== true) {
    await sb.auth.updateUser({ data: { fanly_saved: true } });
  }
}

export async function signOut(): Promise<void> {
  const sb = await getSupabase();
  await sb.auth.signOut({ scope: "local" });
  forgetSession();
}
