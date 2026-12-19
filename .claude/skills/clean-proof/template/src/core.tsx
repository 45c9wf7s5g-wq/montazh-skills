import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AbsoluteFill, OffthreadVideo, Audio, Img, Sequence, staticFile, useCurrentFrame, getInputProps,
  interpolate, spring, Easing, delayRender, continueRender,
} from "remotion";

// ============================================================================
//  «Чистый факт» — тихий документальный стиль: мало графики, но каждая точно в слово.
//  Белые карточки как из iOS, жёлтый маркер, узкий капс белый+жёлтый, спокойные субтитры.
// ============================================================================

export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);
export const YELLOW = "#F7E24A";   // единственный акцентный цвет стиля
export const INK = "#141414";
export const GREY = "#8A8A8E";
export const BLUE = "#3B82F6";     // только для «кнопки-ссылки» (Опубликовать)

// ---------- fonts (free: Oswald OFL, Inter OFL) ----------
const FONTS: [string, string, string][] = [
  ["Head", "fonts/Oswald.ttf", "200 700"],
  ["Inter", "fonts/Inter-Medium.otf", "500"],
  ["Inter", "fonts/Inter-SemiBold.otf", "600"],
  ["Inter", "fonts/Inter-Bold.otf", "700"],
];
export const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all(FONTS.map(([fam, file, weight]) =>
      new FontFace(fam, `url(${staticFile(file)})`, { weight }).load().then((l) => document.fonts.add(l)),
    )).then(() => { setReady(true); requestAnimationFrame(() => continueRender(handle)); });
  }, [handle]);
  return ready;
};

// ---------- helpers ----------
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const useLife = (from: number, to: number, inDur = 0.22, outDur = 0.2) => {
  const t = useCurrentFrame() / FPS;
  const pin = interpolate(t, [from, from + inDur], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  const pout = interpolate(t, [to - outDur, to], [0, 1], { ...CL, easing: Easing.in(Easing.cubic) });
  return { pin, pout, visible: t >= from && t < to, t };
};
export const spr = (f: number, at: number, damping = 16, stiffness = 180, mass = 0.7) =>
  spring({ frame: f - s(at), fps: FPS, config: { damping, stiffness, mass } });

export const Fit: React.FC<{ maxW?: number; align?: "center" | "left"; children: React.ReactNode }> = ({ maxW = 900, align = "center", children }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [k, setK] = useState(1);
  useLayoutEffect(() => {
    if (ref.current) { const nk = Math.min(1, maxW / ref.current.offsetWidth); if (Math.abs(nk - k) > 0.001) setK(nk); }
  });
  return (
    <div style={{ display: "flex", justifyContent: align === "center" ? "center" : "flex-start", width: "100%" }}>
      <span ref={ref} style={{ display: "inline-block", flexShrink: 0, whiteSpace: "nowrap", transform: `scale(${k})`,
        transformOrigin: align === "center" ? "center" : "left center" }}>{children}</span>
    </div>
  );
};

// ============================================================================
// 1. HERO — узкий капс в две строки: первая белая, вторая жёлтая. Слева внизу.
//    Появляется «щелчком» (3 кадра), без размытия. Не чаще раза в ~8 секунд.
// ============================================================================
export const Hero: React.FC<{ from: number; to: number; l1: string; l2?: string; at2?: number; top?: number; size?: number; x?: number; align?: "left" | "center"; dark?: boolean }> =
  ({ from, to, l1, l2, at2, top = 1180, size = 148, x = 70, align = "left", dark = false }) => {
    const f = useCurrentFrame();
    const { pout, visible, t } = useLife(from, to, 0.1, 0.15);
    if (!visible) return null;
    const line = (txt: string, at: number, color: string) => {
      if (t < at) return null;
      const k = spr(f, at, 14, 420, 0.4);
      return <div style={{ transform: `scale(${1.08 - 0.08 * k})`, transformOrigin: align === "left" ? "left center" : "center", opacity: Math.min(1, k * 3) }}>
        <Fit maxW={1080 - x * 2} align={align}><span style={{ fontFamily: "Head", fontWeight: 700, fontSize: size, lineHeight: 0.96,
          color: dark && color === YELLOW ? INK : color, background: dark && color === YELLOW ? YELLOW : undefined, padding: dark && color === YELLOW ? "0 0.12em" : 0,
          borderRadius: 8, display: "inline-block", marginTop: dark && color === YELLOW ? 10 : 0,
          textTransform: "uppercase", letterSpacing: -1, textShadow: dark ? "none" : "0 4px 24px rgba(0,0,0,0.35)" }}>{txt}</span></Fit>
      </div>;
    };
    return (
      <div style={{ position: "absolute", left: x, right: x, top, opacity: 1 - pout }}>
        {line(l1, from, dark ? INK : "white")}
        {l2 && line(l2, at2 ?? from, YELLOW)}
      </div>
    );
  };

// ============================================================================
// 2. SCENE — светлый полноэкранный фон (персиково-лавандовый / лайм / бумага)
//    для «доказательств»: карточки, цифры, графики. Входит мягким растворением.
// ============================================================================
const BG: Record<string, string> = {
  pastel: "radial-gradient(120% 70% at 10% 0%, #FBE3D3 0%, rgba(251,227,211,0) 60%), radial-gradient(110% 80% at 100% 100%, #DCD3F5 0%, rgba(220,211,245,0) 65%), #F3EFEE",
  lime: "radial-gradient(120% 80% at 50% 0%, #F2FFD0 0%, rgba(242,255,208,0) 60%), radial-gradient(120% 90% at 50% 100%, #B9EB6A 0%, rgba(185,235,106,0) 70%), #DDF5A8",
  paper: "radial-gradient(100% 70% at 50% 40%, #FFFFFF 0%, #EDEBE8 100%)",
};
export const Scene: React.FC<{ from: number; to: number; bg?: keyof typeof BG; children?: React.ReactNode }> = ({ from, to, bg = "pastel", children }) => {
  const { pin, pout, visible, t } = useLife(from, to, 0.28, 0.28);
  if (!visible) return null;
  const drift = (t - from) * 6;
  return (
    <AbsoluteFill style={{ opacity: pin * (1 - pout), filter: `blur(${(1 - pin) * 18 + pout * 18}px)` }}>
      <AbsoluteFill style={{ background: BG[bg], backgroundPosition: `${drift}px 0` }} />
      <Grain />
      {children}
    </AbsoluteFill>
  );
};
// живое плёночное зерно — убирает «стерильность» векторной графики
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity, mixBlendMode: "multiply", pointerEvents: "none" }}>
    <svg width="1080" height="1920"><filter id={`g${f % 4}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 4} />
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.2 0" /></filter>
      <rect width="1080" height="1920" filter={`url(#g${f % 4})`} /></svg>
  </AbsoluteFill>;
};

// ============================================================================
// 3. CARD — белая карточка iOS: скругление 34, мягкая тень. Поднимается снизу.
// ============================================================================
export const Card: React.FC<{ from: number; to: number; x?: number; y: number; w: number; pad?: number; rotate?: number; children: React.ReactNode; glass?: boolean }> =
  ({ from, to, x = 540, y, w, pad = 36, rotate = 0, children, glass = false }) => {
    const f = useCurrentFrame();
    const { pout, visible } = useLife(from, to);
    if (!visible) return null;
    const p = spr(f, from, 17, 170, 0.8);
    return (
      <div style={{ position: "absolute", left: x, top: y, width: w, padding: pad, boxSizing: "border-box", borderRadius: 34,
        background: glass ? "rgba(255,255,255,0.82)" : "white", backdropFilter: glass ? "blur(18px)" : undefined,
        boxShadow: "0 24px 60px rgba(30,20,60,0.16), 0 2px 6px rgba(0,0,0,0.06)",
        transform: `translate(-50%, ${(1 - p) * 70}px) scale(${0.94 + 0.06 * p - pout * 0.04}) rotate(${rotate}deg)`,
        opacity: Math.min(1, p * 1.6) * (1 - pout), filter: `blur(${(1 - Math.min(1, p)) * 10 + pout * 10}px)` }}>
        {children}
      </div>
    );
  };
export const Label: React.FC<{ children: React.ReactNode; size?: number; color?: string; weight?: number; style?: React.CSSProperties }> =
  ({ children, size = 30, color = GREY, weight = 500, style }) =>
    <div style={{ fontFamily: "Inter", fontWeight: weight, fontSize: size, color, lineHeight: 1.2, ...style }}>{children}</div>;

// ============================================================================
// 4. MARKER — жёлтый маркер «прокрашивает» слово слева направо в момент `at`
// ============================================================================
export const Marker: React.FC<{ at: number; children: React.ReactNode; color?: string }> = ({ at, children, color = YELLOW }) => {
  const t = useCurrentFrame() / FPS;
  const w = interpolate(t, [at, at + 0.28], [0, 100], { ...CL, easing: Easing.out(Easing.quad) });
  return <span style={{ position: "relative", display: "inline-block", padding: "0 0.12em" }}>
    <span style={{ position: "absolute", left: 0, top: "12%", bottom: "8%", width: `${w}%`, background: color, borderRadius: 6, zIndex: 0 }} />
    <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
  </span>;
};

// ============================================================================
// 5. COUNTER — цифры прокручиваются барабаном с размытием в движении (как одометр)
// ============================================================================
export const Counter: React.FC<{ at: number; value: number; dur?: number; size?: number; color?: string; suffix?: string; font?: "Inter" | "Head" }> =
  ({ at, value, dur = 0.9, size = 120, color = INK, suffix = "", font = "Inter" }) => {
    const t = useCurrentFrame() / FPS;
    const digits = String(value).split("");
    const n = digits.length;
    return <span style={{ display: "inline-flex", alignItems: "baseline", fontFamily: font, fontWeight: 700, fontSize: size, color, lineHeight: 1,
      fontVariantNumeric: "tabular-nums", letterSpacing: -2 }}>
      {digits.map((d, i) => {
        const target = +d;
        const delay = (n - 1 - i) * 0.07;                            // младшие разряды останавливаются раньше
        const k = interpolate(t, [at, at + dur + delay], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) });
        const spins = 2 + i;                                          // старшие разряды крутятся дольше
        const pos = k * (spins * 10 + target);
        const speed = (1 - k) * 22;
        const space = (n - i) % 3 === 0 && i > 0 ? <span style={{ width: size * 0.22 }} /> : null;
        return <React.Fragment key={i}>{space}
          <span style={{ display: "inline-block", height: size, overflow: "hidden", width: "0.62em", position: "relative" }}>
            <span style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center", transform: `translateY(${-(pos % 10) * size}px)`,
              filter: `blur(${Math.min(8, speed * 0.4)}px)` }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((v, j) => <div key={j} style={{ height: size }}>{v}</div>)}
            </span>
          </span></React.Fragment>;
      })}
      {suffix && <span style={{ marginLeft: size * 0.12 }}>{suffix}</span>}
    </span>;
  };
// моменты щелчков счётчика для sfx: ticks(at, 0.9) -> [[t,"tick",0.08], ...]
export const ticks = (at: number, dur = 0.9, n = 9, vol = 0.07): [number, string, number][] =>
  Array.from({ length: n }, (_, i) => [+(at + dur * Math.pow(i / n, 1.6)).toFixed(2), "tick", vol]);

// ============================================================================
// 6. STEPS — сетка пронумерованных пунктов: активный в жёлтой рамке, пройденный зачёркнут
// ============================================================================
export type Step = { label: string; at: number; doneAt?: number };
export const Steps: React.FC<{ from: number; to: number; items: Step[]; y?: number; cols?: number; w?: number }> =
  ({ from, to, items, y = 420, cols = 3, w = 920 }) => {
    const f = useCurrentFrame();
    const { pout, visible, t } = useLife(from, to);
    if (!visible) return null;
    const p = spr(f, from);
    const gap = 16, cw = (w - gap * (cols - 1)) / cols;
    return <div style={{ position: "absolute", left: (1080 - w) / 2, top: y, width: w, display: "flex", flexWrap: "wrap", gap,
      opacity: Math.min(1, p * 1.5) * (1 - pout), transform: `translateY(${(1 - p) * -30}px)` }}>
      {items.map((it, i) => {
        const shown = t >= it.at;
        const active = shown && (it.doneAt === undefined || t < it.doneAt) && !items.some((o, j) => j > i && t >= o.at);
        const strike = it.doneAt === undefined ? 0 : interpolate(t, [it.doneAt, it.doneAt + 0.25], [0, 100], CL);
        const k = spr(f, it.at, 12, 300, 0.5);
        return <div key={i} style={{ width: cw, height: 78, borderRadius: 20, background: "rgba(255,255,255,0.92)", boxSizing: "border-box",
          border: active ? `4px solid ${YELLOW}` : "4px solid rgba(255,255,255,0)", boxShadow: active ? `0 0 0 6px rgba(247,226,74,0.28), 0 10px 24px rgba(0,0,0,0.08)` : "0 8px 20px rgba(0,0,0,0.07)",
          display: "flex", alignItems: "center", gap: 14, padding: "0 20px", transform: `scale(${shown ? 0.92 + 0.08 * k : 1})` }}>
          <span style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 24, color: GREY }}>{i + 1}</span>
          <span style={{ position: "relative", fontFamily: "Inter", fontWeight: 600, fontSize: 30, color: shown ? INK : "transparent", whiteSpace: "nowrap" }}>
            {it.label}
            <span style={{ position: "absolute", left: 0, top: "52%", height: 3, width: `${strike}%`, background: INK, opacity: 0.55 }} />
          </span>
        </div>;
      })}
    </div>;
  };

// ============================================================================
// 7. BARS — простой график: столбики растут, нужные загораются жёлтым
// ============================================================================
export const Bars: React.FC<{ at: number; values: number[]; labels?: string[]; hl?: [number, number][]; h?: number; w?: number }> =
  ({ at, values, labels = [], hl = [], h = 260, w = 860 }) => {
    const f = useCurrentFrame(); const t = f / FPS;
    const max = Math.max(...values); const bw = w / values.length - 18;
    return <div style={{ display: "flex", alignItems: "flex-end", gap: 18, height: h + 70 }}>
      {values.map((v, i) => {
        const g = spr(f, at + i * 0.05, 15, 160);
        const lit = hl.some(([idx, ht]) => idx === i && t >= ht);
        return <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <Label size={24} color={lit ? INK : GREY} weight={600}>{v}%</Label>
          <div style={{ width: bw, height: (v / max) * h * g, borderRadius: 12, background: lit ? YELLOW : "#E9E7EC", transition: "none" }} />
          <Label size={20}>{labels[i] ?? ""}</Label>
        </div>;
      })}
    </div>;
  };

// ============================================================================
// 8. COMMENT BAR — поле комментария: текст печатается, кнопка «Опубликовать» (CTA)
// ============================================================================
export const CommentBar: React.FC<{ from: number; to: number; text: string; typeAt?: number; y?: number; avatar?: string; button?: string; placeholder?: string }> =
  ({ from, to, text, typeAt, y = 420, avatar, button = "Опубликовать", placeholder = "Добавьте комментарий…" }) => {
    const f = useCurrentFrame();
    const { pout, visible, t } = useLife(from, to);
    if (!visible) return null;
    const p = spr(f, from);
    const ta = typeAt ?? from + 0.3;
    const nch = Math.max(0, Math.min(text.length, Math.floor((t - ta) / 0.07)));
    const typed = text.slice(0, nch);
    const blink = Math.floor(t * 2.5) % 2 === 0;
    return <div style={{ position: "absolute", left: 60, right: 60, top: y, height: 112, borderRadius: 999, background: "white",
      boxShadow: "0 18px 40px rgba(0,0,0,0.18)", display: "flex", alignItems: "center", padding: "0 34px 0 18px", gap: 20,
      opacity: Math.min(1, p * 1.5) * (1 - pout), transform: `translateY(${(1 - p) * -40}px) scale(${0.95 + 0.05 * p})` }}>
      <div style={{ width: 76, height: 76, borderRadius: 999, background: "#E6E3EA", overflow: "hidden", flexShrink: 0 }}>
        {avatar && <Img src={staticFile(avatar)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      </div>
      <div style={{ flex: 1, fontFamily: "Inter", fontWeight: 600, fontSize: 44, color: typed ? INK : "#B5B5BA", whiteSpace: "nowrap", overflow: "hidden" }}>
        {typed ? <Marker at={ta + text.length * 0.07 + 0.15}>{typed}</Marker> : placeholder}
        {typed && nch < text.length && blink && <span style={{ color: BLUE }}>|</span>}
      </div>
      <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 34, color: BLUE, opacity: typed ? 1 : 0.4 }}>{button}</div>
    </div>;
  };
// моменты нажатий клавиш для sfx
export const keys = (typeAt: number, text: string, vol = 0.06): [number, string, number][] =>
  text.split("").map((_, i) => [+(typeAt + i * 0.07).toFixed(2), "key", vol]);

// ============================================================================
// 9. PHOTO — настоящее фото/кадр в белой рамке «ложится» с поворотом (как на стол)
// ============================================================================
export const Photo: React.FC<{ from: number; to: number; src: string; x: number; y: number; w: number; rotate?: number }> =
  ({ from, to, src, x, y, w, rotate = -4 }) => {
    const f = useCurrentFrame();
    const { pout, visible } = useLife(from, to);
    if (!visible) return null;
    const p = spr(f, from, 18, 140, 0.9);
    return <div style={{ position: "absolute", left: x, top: y, width: w, padding: 14, paddingBottom: 14, background: "white", borderRadius: 6,
      boxShadow: `0 ${30 - 20 * p}px ${60 - 30 * p}px rgba(0,0,0,${0.35 - 0.1 * p})`,
      transform: `translate(-50%,-50%) rotate(${rotate + (1 - p) * 12}deg) scale(${1.25 - 0.25 * p})`, opacity: Math.min(1, p * 2) * (1 - pout) }}>
      <Img src={staticFile(src)} style={{ width: "100%", display: "block", borderRadius: 2 }} />
    </div>;
  };

// ============================================================================
// 10. TAG — маленькая жёлтая наклейка под углом («Алматы», «новое», «−30%»)
// ============================================================================
export const Tag: React.FC<{ from: number; to: number; text: string; x: number; y: number; rotate?: number; size?: number }> =
  ({ from, to, text, x, y, rotate = 6, size = 40 }) => {
    const f = useCurrentFrame();
    const { pout, visible } = useLife(from, to);
    if (!visible) return null;
    const p = spr(f, from, 10, 300, 0.5);
    return <div style={{ position: "absolute", left: x, top: y, padding: "8px 22px", background: YELLOW, borderRadius: 10,
      fontFamily: "Inter", fontWeight: 700, fontSize: size, color: INK, whiteSpace: "nowrap", boxShadow: "0 10px 24px rgba(0,0,0,0.18)",
      transform: `translate(-50%,-50%) rotate(${rotate}deg) scale(${p * (1 - pout * 0.3)})`, opacity: 1 - pout }}>{text}</div>;
  };

// ============================================================================
// SUBTITLES — 2–3 слова одной строкой, белый Inter SemiBold, строчные, без плашек.
// В WORDS: "|" перед словом = новый субтитр. На светлых сценах цвет сам меняется на тёмный.
// ============================================================================
type Ch = { text: string; start: number; end: number };
export function buildChunks(words: [string, number][], speechEnd: number, maxWords = 3, maxLen = 22): Ch[] {
  const chunks: { w: string[]; start: number; last: number; brk: boolean }[] = [];
  for (const [raw, t] of words) {
    const w = raw.replace("|", "");
    const cur = chunks[chunks.length - 1];
    const len = cur ? cur.w.join(" ").length + w.length + 1 : 0;
    if (!cur || raw.includes("|") || cur.w.length >= maxWords || len > maxLen || cur.brk) chunks.push({ w: [], start: t, last: t, brk: false });
    const c = chunks[chunks.length - 1];
    c.w.push(w.replace(/[.,!?…:;]+$/, "")); c.last = t; c.brk = /[.,!?…:;—]$/.test(w);
  }
  return chunks.map((c, i) => ({
    text: c.w.join(" ").toLowerCase(), start: c.start,
    end: chunks[i + 1] ? Math.min(chunks[i + 1].start, c.last + 0.9) : speechEnd,
  }));
}
const Subs: React.FC<{ chunks: Ch[]; top: number; dark: [number, number][]; tops: [number, number, number][]; hide: [number, number][] }> = ({ chunks, top, dark, tops, hide }) => {
  const f = useCurrentFrame();
  const t = f / FPS + 0.03;
  const c = chunks.find((ch) => t >= ch.start && t < ch.end);
  if (!c || hide.some(([a, b]) => t >= a && t < b)) return null;
  const k = interpolate(t, [c.start, c.start + 0.14], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  const isDark = dark.some(([a, b]) => t >= a && t < b);
  const y = tops.find(([a, b]) => t >= a && t < b)?.[2] ?? top;
  return <div style={{ position: "absolute", left: 60, right: 60, top: y, opacity: k, filter: `blur(${(1 - k) * 5}px)`, transform: `translateY(${(1 - k) * 10}px)` }}>
    <Fit maxW={900}><span style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 60, letterSpacing: -0.5,
      color: isDark ? INK : "white", textShadow: isDark ? "none" : "0 2px 20px rgba(0,0,0,0.6), 0 1px 4px rgba(0,0,0,0.45)" }}>{c.text}</span></Fit>
  </div>;
};

// ============================================================================
// CAMERA + GRADE — приглушённый цвет, виньетка, медленный наезд;
// `zooms` = резкий «скачок» крупнее на фразу (без анимации, как монтажная склейка);
// `bw` = ч/б стоп-момент на сильной фразе (+ звук shutter).
// ============================================================================
const Camera: React.FC<{ zooms: [number, number, number][]; bw: [number, number][]; origin: string; children: React.ReactNode }> = ({ zooms, bw, origin, children }) => {
  const f = useCurrentFrame(); const t = f / FPS;
  const z = zooms.find(([a, b]) => t >= a && t < b);
  const drift = 1.0 + Math.min(0.035, t * 0.0012);   // очень медленный наезд
  const scale = (z ? z[2] : 1) * drift;
  const isBw = bw.some(([a, b]) => t >= a && t < b);
  return <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: origin,
    filter: isBw ? "grayscale(1) contrast(1.12) brightness(1.02)" : "saturate(0.86) contrast(1.06) brightness(0.98)" }}>{children}</AbsoluteFill>;
};
const Vignette: React.FC = () => <AbsoluteFill style={{ pointerEvents: "none",
  background: "radial-gradient(120% 80% at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" }} />;

const OVERLAY_ONLY = (getInputProps() as any)?.overlayOnly === true;

export type ReelCfg = {
  src: string;                          // видео в public/media
  words: [string, number][];            // слова с временем (scripts/words.py)
  speechEnd: number;
  subTop?: number;                      // где субтитры (по умолчанию 1120 — на груди, под лицом)
  subTops?: [number, number, number][]; // [от, до, top] — поменять высоту субтитров на отрезке
  darkSubs?: [number, number][];
  hideSubs?: [number, number][];        // убрать субтитры (пока на экране Hero с теми же словами)        // отрезки со светлым фоном (Scene) → тёмные субтитры
  zooms?: [number, number, number][];   // [от, до, масштаб 1.1–1.25] резкий кроп крупнее
  bw?: [number, number][];              // ч/б отрезки
  origin?: string;                      // центр кропа, обычно лицо: "540px 760px"
  sfx?: [number, string, number?][];    // [секунда, имя из public/sfx, громкость 0.05–0.14]
  music?: { src: string; vol?: number };
};

export const ReelBase: React.FC<{ cfg: ReelCfg; children: React.ReactNode }> = ({ cfg, children }) => {
  const ready = useFonts();
  const chunks = React.useMemo(() => buildChunks(cfg.words, cfg.speechEnd), [cfg]);
  return (
    <AbsoluteFill style={{ background: OVERLAY_ONLY ? "transparent" : "black" }}>
      {!OVERLAY_ONLY && <Camera zooms={cfg.zooms ?? []} bw={cfg.bw ?? []} origin={cfg.origin ?? "540px 760px"}><OffthreadVideo src={staticFile(cfg.src)} /></Camera>}
      {!OVERLAY_ONLY && <><Vignette /><Grain opacity={0.05} /></>}
      {ready && <>
        {children}
        {!OVERLAY_ONLY && <Subs chunks={chunks} top={cfg.subTop ?? 1120} dark={cfg.darkSubs ?? []} tops={cfg.subTops ?? []} hide={cfg.hideSubs ?? []} />}
      </>}
      {cfg.music && <Audio src={staticFile(cfg.music.src)} volume={cfg.music.vol ?? 0.06} />}
      {(cfg.sfx ?? []).map(([at, name, vol = 0.1], i) => (
        <Sequence key={i} from={Math.max(0, s(at) - 1)} durationInFrames={s(1.2)}>
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
