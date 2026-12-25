import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Screen, iconButton, primaryButton } from "@/components/Screen";
import { artistPhoto } from "@/lib/artist-photos";
import { getArtist, type Artist } from "@/lib/artists";
import { deliverFile } from "@/lib/deliver-file";
import { useFanly } from "@/lib/fanly-store";
import { artistName, useT, type Lang, type Strings } from "@/lib/i18n";

export const Route = createFileRoute("/share")({
  head: () => ({
    meta: [
      { title: "بطاقة المشاركة — Fanly" },
      { name: "description", content: "صورة جاهزة تشاركها على تويتر لتخبر الجميع بفنانتك المفضلة." },
      { property: "og:title", content: "بطاقة المشاركة — Fanly" },
      { property: "og:description", content: "صورة جاهزة تشاركها على تويتر لتخبر الجميع بفنانتك المفضلة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ShareCard,
});

/** The artist's portrait, or null when she has none or it fails to load (the card then shows her letter). */
function loadImage(src: string | undefined): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Twitter's 16:9 image size. */
const W = 1200;
const H = 675;

async function drawCard(
  canvas: HTMLCanvasElement,
  artist: Artist | undefined,
  lang: Lang,
  t: Strings,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => css.getPropertyValue(name).trim();
  const display = '"Almarai", sans-serif';
  const sans = display;
  await Promise.all([
    document.fonts.load(`700 100px ${display}`, t.cardFanOf),
    document.fonts.load(`300 100px ${display}`, t.cardFanOf),
    document.fonts.load(`400 30px ${sans}`, t.cardFanOf),
    document.fonts.load(`700 60px ${display}`, "Fanly"),
  ]);

  ctx.fillStyle = token("--background");
  ctx.fillRect(0, 0, W, H);

  const light = ctx.createRadialGradient(W / 2, -120, 0, W / 2, -120, 760);
  light.addColorStop(0, token("--tint"));
  light.addColorStop(1, token("--background"));
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, W, H);

  // Portrait: a soft rounded square, like the tiles in the app.
  const hue = artist?.hue ?? 278;
  const side = 360;
  const px = 96;
  const py = 132;
  const name = artist ? artistName(artist, lang) : null;
  const photo = artist ? await loadImage(artistPhoto(artist.id)) : null;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, side, side, 84);
  ctx.clip();
  ctx.fillStyle = `oklch(0.31 0.035 ${hue})`;
  ctx.fillRect(px, py, side, side);
  if (photo) {
    ctx.drawImage(photo, px, py, side, side);
  } else {
    ctx.fillStyle = `oklch(0.86 0.05 ${hue})`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `300 160px ${display}`;
    ctx.fillText(name ? name.charAt(0) : "F", px + side / 2, py + side / 2 + 8);
  }
  ctx.restore();
  ctx.strokeStyle = token("--border");
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(px, py, side, side, 84);
  ctx.stroke();

  // Text
  const rtl = t.dir === "rtl";
  const edge = rtl ? W - 96 : 540;
  ctx.direction = t.dir;
  ctx.textAlign = rtl ? "right" : "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = token("--muted-foreground");
  ctx.font = `400 38px ${sans}`;
  ctx.fillText(name ? t.cardFanOf : t.cardOn, edge, 226);

  ctx.fillStyle = token("--foreground");
  const title = name ?? "Fanly";
  let size = 104;
  ctx.font = `700 ${size}px ${display}`;
  while (ctx.measureText(title).width > 560 && size > 60) {
    size -= 6;
    ctx.font = `700 ${size}px ${display}`;
  }
  ctx.fillText(title, edge, 356);

  ctx.fillStyle = token("--halo");
  ctx.fillRect(rtl ? edge - 56 : edge, 412, 56, 3);

  ctx.fillStyle = token("--muted-foreground");
  ctx.font = `400 32px ${sans}`;
  ctx.fillText(t.cardInvite, edge, 478);

  // Wordmark
  ctx.direction = "ltr";
  ctx.textAlign = "left";
  ctx.fillStyle = token("--foreground");
  ctx.font = `700 40px ${display}`;
  ctx.fillText("Fanly", 96, H - 64);
}

function ShareCard() {
  const { ready, favorite } = useFanly();
  const { lang, t } = useT();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<Blob | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!ready || !canvas) return;
    let cancelled = false;
    setImage(null);
    void drawCard(canvas, getArtist(favorite), lang, t).then(() => {
      canvas.toBlob((blob) => {
        if (!cancelled) setImage(blob);
      }, "image/png");
    });
    return () => {
      cancelled = true;
    };
  }, [ready, favorite, lang, t]);

  return (
    <Screen>
      <header className="flex items-center px-4 pt-safe">
        <Link
          to="/chats"
          aria-label={t.backToChats}
          className={iconButton}
        >
          <ChevronRight className="size-5 ltr:rotate-180" strokeWidth={1.75} />
        </Link>
      </header>

      <main className="flex-1 px-6 pt-6">
        <h1 className="font-display text-[1.375rem] font-bold leading-snug">{t.shareCard}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t.shareHint}</p>

        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          role="img"
          aria-label={t.shareCanvasLabel}
          className="mt-7 aspect-[16/9] w-full rounded-3xl border shadow-soft"
        />
      </main>

      <div className="px-6 pt-8 pb-safe">
        <button
          type="button"
          disabled={!image}
          onClick={() => {
            if (image) void deliverFile(image, "fanly-card.png");
          }}
          className={primaryButton}
        >
          {t.saveImage}
        </button>
      </div>
    </Screen>
  );
}
