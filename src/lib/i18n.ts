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

  saveFriend: "احفظ هذا الصديق",
  guestNote: "ستختفي هذه الدردشة بمجرد خروجك إن لم تسجّل.",
  guestNoteList: "دردشاتك ستختفي بمجرد خروجك إن لم تسجّل.",
  register: "سجّل",
  saveTitle: "احفظ دردشاتك",
  saveBody: "سجّل ببريدك لتبقى دردشاتك وأصدقاؤك معك على أي جهاز. إن لم تسجّل فستختفي بمجرد خروجك.",
  email: "البريد الإلكتروني",
  password: "كلمة المرور",
  passwordHint: "8 أحرف على الأقل",
  continueLabel: "متابعة",
  linkSent: (email: string) => `أرسلنا رابط تأكيد إلى ${email}. افتحه على هذا الجهاز لإكمال التسجيل.`,
  choosePassword: "اختر كلمة مرور",
  choosePasswordBody: "بها تدخل إلى دردشاتك من أي جهاز.",
  savedDone: "تم حفظ حسابك",
  savedTitle: "حسابك محفوظ",
  savedBody: "دردشاتك ستبقى معك على أي جهاز تدخل منه.",
  nothingToSave: "ابدأ دردشة أولًا، ثم احفظها إن أردت.",
  signIn: "تسجيل الدخول",
  signInTitle: "أهلًا بعودتك",
  signInBody: "ادخل لتجد دردشاتك المحفوظة.",
  signOut: "تسجيل الخروج",
  authError: "تعذّر إتمام العملية. تحقّق من البيانات وحاول مرة أخرى.",
  sendError: "تعذّر إرسال الرسالة",
  matchError: "تعذّر البحث الآن. حاول بعد قليل.",
  actionError: "حدث خطأ. حاول مرة أخرى.",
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

  saveFriend: "Keep this friend",
  guestNote: "This chat disappears as soon as you leave unless you register.",
  guestNoteList: "Your chats disappear as soon as you leave unless you register.",
  register: "Register",
  saveTitle: "Keep your chats",
  saveBody: "Register with your email to keep your chats and friends on any device. Without it they disappear as soon as you leave.",
  email: "Email",
  password: "Password",
  passwordHint: "At least 8 characters",
  continueLabel: "Continue",
  linkSent: (email) => `We sent a confirmation link to ${email}. Open it on this device to finish.`,
  choosePassword: "Choose a password",
  choosePasswordBody: "You will use it to open your chats on any device.",
  savedDone: "Your account is saved",
  savedTitle: "Your account is saved",
  savedBody: "Your chats stay with you on any device you sign in from.",
  nothingToSave: "Start a chat first, then keep it if you like.",
  signIn: "Sign in",
  signInTitle: "Welcome back",
  signInBody: "Sign in to find your saved chats.",
  signOut: "Sign out",
  authError: "That did not work. Check your details and try again.",
  sendError: "The message could not be sent",
  matchError: "We cannot search right now. Try again shortly.",
  actionError: "Something went wrong. Try again.",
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

export function artistName(artist: Artist, l: Lang): string {
  return l === "en" ? artist.nameEn : artist.name;
}

/** Other fans are stored as a numbered alias; show it in the current language. */
export function fanAlias(alias: string, t: Strings): string {
  return t.fanAlias(alias.replace(/\D+/g, ""));
}
