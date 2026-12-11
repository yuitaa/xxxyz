// 時刻連動の小ネタ1行。すべて計算のみで、外部APIやデータテーブルは使わない。
// 精度は小ネタ用途向けの近似（節気の境界は1時間以内、日の出入りは数分程度）。

import { pick } from "./rand";

const TOKYO = { lat: 35.6812, lon: 139.7671 };
const SYNODIC = 29.530588853; // 朔望月（日）
const NEW_MOON_REF = Date.UTC(2000, 0, 6, 18, 14); // 既知の新月

// 太陽黄経 0°=春分 から15°刻み
const SEKKI = [
  "春分",
  "清明",
  "穀雨",
  "立夏",
  "小満",
  "芒種",
  "夏至",
  "小暑",
  "大暑",
  "立秋",
  "処暑",
  "白露",
  "秋分",
  "寒露",
  "霜降",
  "立冬",
  "小雪",
  "大雪",
  "冬至",
  "小寒",
  "大寒",
  "立春",
  "雨水",
  "啓蟄",
];

// 月齢の上限 -> 潮回り（近似）
const TIDE: [number, string][] = [
  [2.5, "大潮"],
  [5.5, "中潮"],
  [8.5, "小潮"],
  [9.5, "長潮"],
  [10.5, "若潮"],
  [13.5, "中潮"],
  [17.5, "大潮"],
  [20.5, "中潮"],
  [23.5, "小潮"],
  [24.5, "長潮"],
  [25.5, "若潮"],
  [SYNODIC, "中潮"],
];

function getJstParts(date: Date) {
  // 日本には夏時間がないので、UTC+9へのシフトで足りる
  const jst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  return {
    year: jst.getUTCFullYear(),
    month: jst.getUTCMonth() + 1,
    day: jst.getUTCDate(),
    hour: jst.getUTCHours(),
  };
}

function dayOfYear(year: number, month: number, day: number): number {
  return (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 86400000 + 1;
}

function solarLongitude(date: Date): { lon: number; rate: number } {
  // Meeus の低精度式。誤差は概ね0.01°程度
  const jd = date.getTime() / 86400000 + 2440587.5;
  const t = (jd - 2451545.0) / 36525;
  const l0 = 280.46646 + t * (36000.76983 + 0.0003032 * t);
  const m = ((357.52911 + t * (35999.05029 - 0.0001537 * t)) * Math.PI) / 180;
  const c =
    (1.914602 - t * (0.004817 + 0.000014 * t)) * Math.sin(m) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * m) +
    0.000289 * Math.sin(3 * m);
  const omega = ((125.04 - 1934.136 * t) * Math.PI) / 180;
  const lon =
    (((l0 + c - 0.00569 - 0.00478 * Math.sin(omega)) % 360) + 360) % 360;
  // 近日点付近では太陽の見かけの動きが速くなる（離心率による補正）
  const rate = 0.9856 * (1 + 0.0334 * Math.cos(m));
  return { lon, rate };
}

function moonLine(date: Date): string {
  const age =
    ((((date.getTime() - NEW_MOON_REF) / 86400000) % SYNODIC) + SYNODIC) %
    SYNODIC;
  const illum = ((1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2) * 100;
  const toFull = (SYNODIC / 2 - age + SYNODIC) % SYNODIC;
  return `月齢${age.toFixed(1)}、月の明るさ約${Math.round(illum)}%。満月まであと約${Math.round(toFull)}日`;
}

function sunriseSunset(doy: number): [number, number] {
  // JSTの分で返す。太陽赤緯と均時差の近似式
  const decl =
    (-23.44 * Math.cos(((360 / 365) * (doy + 10) * Math.PI) / 180) * Math.PI) /
    180;
  const lat = (TOKYO.lat * Math.PI) / 180;
  const cosH =
    (Math.cos((90.833 * Math.PI) / 180) - Math.sin(lat) * Math.sin(decl)) /
    (Math.cos(lat) * Math.cos(decl));
  const h = (Math.acos(Math.max(-1, Math.min(1, cosH))) * 180) / Math.PI;
  const b = ((360 / 365) * (doy - 81) * Math.PI) / 180;
  const eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  return [
    720 - 4 * (TOKYO.lon + h) - eot + 540,
    720 - 4 * (TOKYO.lon - h) - eot + 540,
  ];
}

function hm(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${Math.floor(m / 60)}時${String(m % 60).padStart(2, "0")}分`;
}

function morningLine(doy: number): string {
  const [rise, set] = sunriseSunset(doy);
  const [riseY, setY] = sunriseSunset(doy - 1);
  const diff = Math.round(set - rise - (setY - riseY));
  const diffText =
    diff === 0
      ? "昼の長さは昨日とほぼ同じです"
      : `昼の長さは昨日より約${Math.abs(diff)}分${diff > 0 ? "長く" : "短く"}なります`;
  return `東京の日の出は${hm(rise)}、日の入りは${hm(set)}。${diffText}`;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x];
  return [r, g, b].map((v) => Math.round((v + m) * 255)) as [
    number,
    number,
    number,
  ];
}

function progressBar(filled: number, color: boolean): string {
  if (!color) return "█".repeat(filled) + "░".repeat(20 - filled);
  // curl のときだけ、ANSI TrueColor で虹色グラデーションにする
  let bar = "";
  for (let i = 0; i < filled; i++) {
    const [r, g, b] = hslToRgb((i / 19) * 300, 0.55, 0.75);
    bar += `\x1b[38;2;${r};${g};${b}m█`;
  }
  if (filled < 20) bar += `\x1b[38;2;80;80;80m${"░".repeat(20 - filled)}`;
  return bar + "\x1b[0m";
}

function progressLine(year: number, doy: number, color: boolean): string {
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const pct = (doy / (leap ? 366 : 365)) * 100;
  const filled = Math.round(pct / 5);
  return `${year} PROGRESS [${progressBar(filled, color)}] ${pct.toFixed(1)}%`;
}

function countdownLine(
  date: Date,
  year: number,
  month: number,
  day: number,
): string {
  const { lon, rate } = solarLongitude(date);
  const idx = Math.floor(lon / 15);
  const days = ((idx + 1) * 15 - lon) / rate;
  const toNewYear =
    (Date.UTC(year + 1, 0, 1) - Date.UTC(year, month - 1, day)) / 86400000;
  const next = SEKKI[(idx + 1) % 24];
  const untilSekki =
    days < 1 / 24
      ? `まもなく${next}です`
      : days < 1
        ? `${next}まであと約${Math.round(days * 24)}時間`
        : `${next}まであと約${Math.round(days)}日`;
  const newYearText =
    month === 1 && day === 1
      ? "今日は元日です"
      : `元日まであと${toNewYear}日です`;
  return `節気は${SEKKI[idx]}、${untilSekki}。${newYearText}`;
}

export function getGimmickString(date: Date, color = false): string {
  const { year, month, day } = getJstParts(date);
  const doy = dayOfYear(year, month, day);

  const lines = [
    progressLine(year, doy, color),
    "",
    moonLine(date),
    morningLine(doy),
    countdownLine(date, year, month, day),
  ];

  return lines.join("\n");
}

export function getGreetingString(date: Date): string {
  const { hour } = getJstParts(date);
  if (hour <= 3)
    return pick(["こんばんは", "夜更かしですね", "まだ起きてるんですか?"]);
  if (hour <= 5) return pick(["おはようございます", "早起きですね"]);
  if (hour <= 9) return pick(["おはようございます", "おはよう"]);
  if (hour === 12) return pick(["こんにちは", "お昼ですね"]);
  if (hour <= 16) return "こんにちは";
  if (hour <= 18) return pick(["こんばんは", "お疲れさまです"]);
  return "こんばんは";
}
