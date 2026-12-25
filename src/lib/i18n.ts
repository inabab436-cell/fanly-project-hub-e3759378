// Interface language: formal Arabic by default, English on request.
import { useSyncExternalStore } from "react";
import type { Artist } from "./artists";

export type Lang = "ar" | "en";

const ar = {
  dir: "rtl" as "rtl" | "ltr",
  switchTo: "English",
  timeLocale: "ar-u-nu-latn",

  start: "ابدأ",
  chats: "الدردشات",
  matchLabel: "أنت ومعجب آخر تحبّان الفنانة نفسها",
  homeEyebrow: "دردشة المعجبين",
  homeTitle: "اختر فنانتك،",
  homeTitleAccent: "ودردش مع معجب يحبّها مثلك.",
  homeSteps: ["اختر فنانتك", "نجد لك معجبًا", "ابدأ الدردشة"],
  homeArtists: (n: number) => `${n} فنانة بانتظارك`,

  pickTitle: "من فنانتك؟",
  pickHint: "اختر فنانتك المفضلة.",
  favoriteLabel: "فنانتك المفضلة",
  otherArtists: "فنانات أخريات",
  optionalCount: (n: number, max: number) => `اختياري · ${n} من ${max}`,
  findFan: "ابحث عن معجب",

  waitingLines: [
    "نبحث عن شخص يحفظ كل الأغاني مثلك…",
    "لحظات… هناك معجب يعيد الأغنية نفسها للمرة العاشرة.",
    "المعجبون الحقيقيون يحتاجون إلى بعض الوقت.",
    "نقلّب في أشرطة الكاسيت… لحظة.",
  ],
  waitingTime: "وقت الانتظار",
  searchIncludes: (names: string) => `البحث الآن يشمل ${names}`,
  searchingAmong: (name: string) => `نبحث بين معجبي ${name}`,
  listSeparator: "، ",
  widen: "وسّع البحث",
  widenWithExtras: "نبحث أيضًا بين معجبي فناناتك الأخريات",
  widenAddExtras: "أضف فنانات أخريات لنجد لك معجبًا أسرع",
  cancel: "إلغاء",

  fanAlias: (n: string) => `معجب ${n}`,
  fanOf: (name: string) => `من معجبي ${name}`,
  chatMissing: "هذه الدردشة غير موجودة",
  backToChats: "العودة إلى الدردشات",
  report: "إبلاغ",
  reportTitle: (alias: string) => `هل تريد الإبلاغ عن ${alias}؟`,
  reportedBefore: "سبق أن أبلغت عن هذه الدردشة.",
  reportBody: "سنراجع هذه الدردشة.",
  reportDone: "وصلنا بلاغك",
  block: "حظر",
  blockTitle: (alias: string) => `هل تريد حظر ${alias}؟`,
  blockBody: "ستُحذف الدردشة من عندك ولن نوصلكما ببعضكما مرة أخرى.",
  blockDone: "تم الحظر",
  bothLove: (name: string) => `كلاكما يحبّ ${name}`,
  typing: "يكتب…",
  yourMessage: "رسالتك",
  writeMessage: "اكتب رسالة",
  send: "إرسال",

  shareCard: "بطاقة المشاركة",
  noChats1: "لا توجد دردشات بعد.",
  noChats2: "ابدأ دردشة جديدة وستجدها هنا.",
  youPrefix: (text: string) => `أنت: ${text}`,
  noMessages: "لا توجد رسائل بعد",
  newChat: "دردشة جديدة",

  shareHint: "صورة جاهزة لتويتر.",
  shareCanvasLabel: "بطاقة مشاركة Fanly",
  saveImage: "حفظ الصورة",
  cardFanOf: "أنا من معجبي",
  cardOn: "أنا على",
  cardInvite: "تعالَ ندردش مع معجبين مثلنا.",

  notFoundTitle: "الصفحة غير موجودة",
  notFoundBody: "الصفحة التي تبحث عنها غير موجودة أو نُقلت.",
  home: "الرئيسية",
  errorTitle: "تعذّر فتح الصفحة",
  errorBody: "حدثت مشكلة من جهتنا. حاول مرة أخرى أو عُد إلى الرئيسية.",
  retry: "حاول مرة أخرى",

  /** Automatic replies of the pretend fan; {a} is the artist's name. */
  replies: [
    "وأنا كذلك",
    "حقًّا؟ أنا أستمع إلى {a} كل يوم تقريبًا",
    "ألبومها الأخير كان مختلفًا تمامًا",
    "ما أكثر أغنية تحبها لها؟",
    "هذا رأيي تمامًا",
    "هل حضرت لها حفلًا من قبل؟",
    "هههه صحيح",
    "{a} لا مثيل لها بصراحة",
    "أنا من معجبيها منذ زمن طويل",
    "ومتى بدأت تستمع إليها؟",
  ],
};

export type Strings = typeof ar;

const en: Strings = {
  dir: "ltr",
  switchTo: "العربية",
  timeLocale: "en",

  start: "Start",
  chats: "Chats",
  matchLabel: "You and another fan love the same artist",
  homeEyebrow: "Fan chat",
  homeTitle: "Pick your artist,",
  homeTitleAccent: "and chat with a fan who loves her too.",
  homeSteps: ["Pick your artist", "We find a fan", "Start chatting"],
  homeArtists: (n) => `${n} artists waiting for you`,

  pickTitle: "Who is your artist?",
  pickHint: "Pick your favorite artist.",
  favoriteLabel: "Your favorite artist",
  otherArtists: "Other artists",
  optionalCount: (n, max) => `Optional · ${n} of ${max}`,
  findFan: "Find a fan",

  waitingLines: [
    "Looking for someone who knows every song by heart, like you…",
    "One moment… a fan is replaying the same song for the tenth time.",
    "Real fans take a little time.",
    "Flipping through the cassettes… hold on.",
  ],
  waitingTime: "Waiting time",
  searchIncludes: (names) => `Now searching ${names}`,
  searchingAmong: (name) => `Searching among ${name} fans`,
  listSeparator: ", ",
  widen: "Widen the search",
  widenWithExtras: "Also search among fans of your other artists",
  widenAddExtras: "Add other artists to find a fan faster",
  cancel: "Cancel",

  fanAlias: (n) => `Fan ${n}`,
  fanOf: (name) => `${name} fan`,
  chatMissing: "This chat does not exist",
  backToChats: "Back to chats",
  report: "Report",
  reportTitle: (alias) => `Report ${alias}?`,
  reportedBefore: "You have already reported this chat.",
  reportBody: "We will review this chat.",
  reportDone: "We received your report",
  block: "Block",
  blockTitle: (alias) => `Block ${alias}?`,
  blockBody: "The chat will be removed and you will not be matched with each other again.",
  blockDone: "Blocked",
  bothLove: (name) => `You both love ${name}`,
  typing: "Typing…",
  yourMessage: "Your message",
  writeMessage: "Write a message",
  send: "Send",

  shareCard: "Share card",
  noChats1: "No chats yet.",
  noChats2: "Start a new chat and you will find it here.",
  youPrefix: (text) => `You: ${text}`,
  noMessages: "No messages yet",
  newChat: "New chat",

  shareHint: "An image ready for Twitter.",
  shareCanvasLabel: "Fanly share card",
  saveImage: "Save image",
  cardFanOf: "I'm a fan of",
  cardOn: "I'm on",
  cardInvite: "Come chat with fans like us.",

  notFoundTitle: "Page not found",
  notFoundBody: "The page you are looking for does not exist or has moved.",
  home: "Home",
  errorTitle: "This page could not open",
  errorBody: "Something went wrong on our side. Try again or go back home.",
  retry: "Try again",

  replies: [
    "Me too",
    "Really? I listen to {a} almost every day",
    "Her last album was something else",
    "Which song of hers do you love most?",
    "That's exactly what I think",
    "Have you been to one of her concerts?",
    "Haha true",
    "Honestly, there is no one like {a}",
    "I've been a fan for a very long time",
    "So when did you start listening to her?",
  ],
};

const STRINGS: Record<Lang, Strings> = { ar, en };

export const LANG_KEY = "fanly:lang";

let lang: Lang = "ar";
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    if (localStorage.getItem(LANG_KEY) === "en") lang = "en";
  } catch {
    // Storage unavailable: stay in Arabic.
  }
}

export function getLang(): Lang {
  load();
  return lang;
}

export function setLang(next: Lang) {
  lang = next;
  loaded = true;
  try {
    localStorage.setItem(LANG_KEY, next);
  } catch {
    // Storage unavailable: the choice lasts for this visit only.
  }
  document.documentElement.lang = next;
  document.documentElement.dir = STRINGS[next].dir;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useT(): { lang: Lang; t: Strings } {
  const current = useSyncExternalStore(subscribe, getLang, () => "ar" as Lang);
  return { lang: current, t: STRINGS[current] };
}

export function stringsFor(l: Lang): Strings {
  return STRINGS[l];
}

export function artistName(artist: Artist, l: Lang): string {
  return l === "en" ? artist.nameEn : artist.name;
}

/** Other fans are stored as a numbered alias; show it in the current language. */
export function fanAlias(alias: string, t: Strings): string {
  return t.fanAlias(alias.replace(/\D+/g, ""));
}
