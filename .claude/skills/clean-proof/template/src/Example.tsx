import React from "react";
import { useCurrentFrame } from "remotion";
import { ReelBase, ReelCfg, Hero, Scene, Card, Label, Marker, Counter, Tag, ticks, spr, FPS, INK, GREY, YELLOW } from "./core";

const cfg: ReelCfg = {
  src: "media/v1.mp4",
  speechEnd: 40.2,
  origin: "500px 760px",
  words: [
    ["Новогодний", 0.0], ["розыгрыш", 0.82], ["от", 1.3], ["Global", 1.62], ["Ceramica", 1.96],
    ["|В", 2.9], ["преддверии", 3.02], ["|Нового", 3.42], ["года", 3.8], ["|мы", 4.02], ["хотим", 4.18], ["подарить", 4.46],
    ["|не", 4.84], ["только", 5.06], ["вам", 5.32], ["|праздничное", 5.54], ["настроение,", 5.98],
    ["но", 6.8], ["и", 6.94], ["приятные", 7.08], ["|подарки.", 7.5],
    ["В", 8.7], ["знак", 8.74], ["благодарности", 8.9], ["|за", 9.6], ["вашу", 9.84], ["любовь", 10.1], ["|и", 10.56], ["доверие", 10.68],
    ["|мы", 11.22], ["разыграем", 11.5], ["|300", 12.06], ["тысяч", 12.36], ["тенге", 12.8],
    ["|в", 13.34], ["виде", 13.46], ["|подарочных", 13.82], ["сертификатов.", 14.38],
    ["Наши", 15.64], ["призы.", 15.8],
    ["Первое", 16.54], ["место", 16.74], ["|сертификат", 17.2], ["на", 17.6], ["сумму", 17.78], ["|150", 18.06], ["тысяч", 18.54], ["тенге.", 18.98],
    ["Второе", 19.54], ["место", 19.94], ["|сертификат", 20.24], ["на", 20.7], ["сумму", 20.84], ["|100", 21.12], ["тысяч", 21.4], ["тенге.", 21.64],
    ["Третье", 22.32], ["место", 22.62], ["|сертификат", 22.96], ["на", 23.48], ["сумму", 23.68], ["|50", 23.92], ["тысяч", 24.34], ["тенге.", 24.68],
    ["Хотите", 26.24], ["стать", 26.58], ["обладателем", 26.78], ["|одного", 27.38], ["из", 27.68], ["наших", 27.9], ["|подарочных", 28.08], ["сертификатов?", 28.54],
    ["Тогда", 29.14], ["участвуйте", 29.6], ["|в", 30.12], ["розыгрыше.", 30.26],
    ["Все", 31.02], ["условия", 31.16], ["|и", 31.66], ["участие", 31.84], ["|читайте", 32.34], ["под", 32.72], ["этим", 32.92], ["постом.", 33.12],
    ["Не", 33.7], ["упустите", 33.8], ["свой", 34.34], ["шанс.", 34.46],
    ["25", 35.37], ["декабря", 36.13], ["|узнаем", 36.91], ["имена", 37.31], ["|трёх", 37.65], ["счастливчиков.", 37.79],
    ["Участвуйте!", 38.75],
  ],
  zooms: [[5.54, 8.65, 1.13], [11.22, 15.55, 1.06], [36.91, 38.7, 1.12]],
  hideSubs: [[0, 2.85], [33.65, 35.2], [35.3, 36.9], [38.7, 41]],
  darkSubs: [[15.6, 35.2]],
  subTops: [[15.6, 35.2, 1470], [35.2, 41, 1440]],
  sfx: [
    [0.0, "thump", 0.12], [1.62, "thump", 0.1],
    [5.54, "swish", 0.05],
    [11.4, "tap", 0.09], ...ticks(12.06, 0.9), [13.34, "tap", 0.06],
    [15.5, "swish", 0.08],
    [16.54, "tap", 0.09], ...ticks(18.06, 0.8, 8, 0.06),
    [19.54, "tap", 0.09], ...ticks(21.12, 0.8, 8, 0.06),
    [22.32, "tap", 0.09], ...ticks(23.92, 0.7, 7, 0.06), [24.7, "bell", 0.05],
    [26.78, "tap", 0.05], [27.38, "tap", 0.05], [27.9, "tap", 0.05],
    [29.1, "swish", 0.05], [29.6, "tap", 0.09], [32.72, "tap", 0.06],
    [33.7, "thump", 0.12], [34.34, "thump", 0.1],
    [35.15, "swish", 0.08], [35.37, "tap", 0.09], [36.13, "bell", 0.06], [37.79, "tap", 0.08],
    [38.75, "thump", 0.12],
  ],
};

// карточка приза: место слева, сумма барабаном справа
const Prize: React.FC<{ from: number; to: number; y: number; place: string; value: number; countAt: number; litFrom?: number; litTo?: number }> =
  ({ from, to, y, place, value, countAt, litFrom, litTo }) => {
    const t = useCurrentFrame() / FPS;
    const lit = litFrom !== undefined && t >= litFrom && t < (litTo ?? 99);
    return <Card from={from} to={to} y={y} w={920} pad={34}>
      <div style={{ position: "absolute", inset: -4, borderRadius: 38, border: `5px solid ${lit ? YELLOW : "transparent"}`,
        boxShadow: lit ? "0 0 0 8px rgba(247,226,74,0.25)" : "none" }} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <Label size={30} color={GREY}>подарочный сертификат</Label>
          <Label size={52} color={INK} weight={700} style={{ marginTop: 6 }}>{place}</Label>
        </div>
        <Counter at={countAt} value={value} size={92} suffix="₸" dur={0.8} />
      </div>
    </Card>;
  };

const Arrow: React.FC<{ from: number; to: number; y: number }> = ({ from, to, y }) => {
  const f = useCurrentFrame(); const t = f / FPS;
  if (t < from || t >= to) return null;
  const p = spr(f, from);
  return <div style={{ position: "absolute", left: 0, right: 0, top: y + Math.sin(t * 6) * 10, display: "flex", justifyContent: "center", opacity: Math.min(1, p) }}>
    <svg width="90" height="110" viewBox="0 0 90 110"><path d="M45 8 V92 M12 62 L45 96 L78 62" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>;
};

export const Example: React.FC = () => (
  <ReelBase cfg={cfg}>
    {/* 0–2.8 открытие */}
    <Hero from={0} to={2.85} l1="Новогодний розыгрыш" l2="Global Ceramica" at2={1.62} top={1180} />

    {/* 11.2–15.5 сумма розыгрыша */}
    <Card from={11.4} to={15.55} y={1230} w={900} pad={34} glass>
      <Label size={32}>разыгрываем</Label>
      <div style={{ marginTop: 4 }}><Counter at={12.06} value={300000} size={118} suffix="₸" /></div>
      <Label size={36} color={INK} weight={600} style={{ marginTop: 10, opacity: 1 }}>
        в <Marker at={13.82}>подарочных сертификатах</Marker>
      </Label>
    </Card>

    {/* 15.6–35.2 светлая сцена с призами (в исходнике тут пустой кадр) */}
    <Scene from={15.55} to={35.2} bg="pastel">
      <div style={{ position: "absolute", left: 0, right: 0, top: 430, textAlign: "center", opacity: 1 }}>
        <SceneTitle from={15.64} to={28.95} text="Наши призы" />
      </div>
      <Prize from={16.54} to={28.95} y={600} place="1 место" value={150000} countAt={18.06} litFrom={26.78} litTo={27.38} />
      <Prize from={19.54} to={28.95} y={830} place="2 место" value={100000} countAt={21.12} litFrom={27.38} litTo={27.9} />
      <Prize from={22.32} to={28.95} y={1060} place="3 место" value={50000} countAt={23.92} litFrom={27.9} litTo={28.95} />

      <Card from={29.6} to={33.6} y={640} w={900} pad={44}>
        <Label size={30}>розыгрыш · 300 000 ₸</Label>
        <Label size={66} color={INK} weight={700} style={{ marginTop: 10 }}>Как участвовать?</Label>
        <Label size={44} color={INK} weight={600} style={{ marginTop: 26 }}>
          все условия — <Marker at={32.72}>под этим постом</Marker>
        </Label>
      </Card>
      <Arrow from={32.72} to={33.6} y={1010} />

      <Hero from={33.7} to={35.2} l1="Не упустите" l2="свой шанс" at2={34.34} top={760} align="center" dark size={170} />
    </Scene>

    {/* 35.2–40 итоги */}
    <Card from={35.37} to={38.7} x={700} y={1180} w={560} pad={34}>
      <Label size={30}>итоги розыгрыша</Label>
      <Label size={78} color={INK} weight={700} style={{ marginTop: 6 }}><Marker at={36.13}>25 декабря</Marker></Label>
    </Card>
    <Tag from={37.79} to={38.7} text="3 счастливчика" x={890} y={1185} rotate={6} size={36} />
    <Hero from={38.75} to={40.25} l1="Участвуйте!" top={1220} size={170} />
  </ReelBase>
);

const SceneTitle: React.FC<{ from: number; to: number; text: string }> = ({ from, to, text }) => {
  const f = useCurrentFrame(); const t = f / FPS;
  if (t < from || t >= to) return null;
  const p = spr(f, from);
  return <div style={{ fontFamily: "Inter", fontWeight: 700, fontSize: 64, color: INK, letterSpacing: -1, opacity: Math.min(1, p * 1.5),
    transform: `translateY(${(1 - p) * 20}px)` }}>{text}</div>;
};
