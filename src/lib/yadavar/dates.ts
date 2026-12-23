/** تبدیل جلالی ↔ میلادی (الگوریتم jalaali-js). */

export type JDate = { jy: number; jm: number; jd: number };
export type GDate = { gy: number; gm: number; gd: number };

function div(a: number, b: number): number {
  return Math.trunc(a / b);
}

function mod(a: number, b: number): number {
  return a - Math.trunc(a / b) * b;
}

function jalCal(jy: number): { leap: number; gy: number; march: number } {
  const breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
  const bl = breaks.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = breaks[0]!;
  let jump = 0;
  let jm: number;

  if (jy < jp || jy >= breaks[bl - 1]!) {
    throw new Error("Invalid Jalaali year " + jy);
  }

  for (let i = 1; i < bl; i += 1) {
    jm = breaks[i]!;
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;

  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

function g2d(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn: number): GDate {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function j2d(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function d2j(jdn: number): JDate {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;
  let jm: number;
  let jd: number;
  if (k >= 0) {
    if (k <= 185) {
      jm = 1 + div(k, 31);
      jd = mod(k, 31) + 1;
      return { jy, jm, jd };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  jm = 7 + div(k, 30);
  jd = mod(k, 30) + 1;
  return { jy, jm, jd };
}

export function toJalaali(gy: number, gm: number, gd: number): JDate {
  return d2j(g2d(gy, gm, gd));
}

export function toGregorian(jy: number, jm: number, jd: number): GDate {
  return d2g(j2d(jy, jm, jd));
}

export function isLeapJalaaliYear(jy: number): boolean {
  return jalCal(jy).leap === 0;
}

export function monthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isLeapJalaaliYear(jy) ? 30 : 29;
}

export const MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

export const WEEK_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"] as const;
export const WEEK_FULL = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"] as const;

const FA = "۰۱۲۳۴۵۶۷۸۹";

export function faDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => FA[Number(d)] ?? d);
}

export function formatGrouped(n: number): string {
  return new Intl.NumberFormat("fa-IR").format(Math.round(n));
}

export function latinDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function isoFromParts(y: number, m: number, d: number): string {
  return `${y}-${pad(m)}-${pad(d)}`;
}

export function partsFromIso(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return { y: y ?? 1970, m: m ?? 1, d: d ?? 1 };
}

export function dateFromIso(iso: string): Date {
  const { y, m, d } = partsFromIso(iso);
  return new Date(y, m - 1, d);
}

export function todayIso(now = new Date()): string {
  return isoFromParts(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function addDays(iso: string, days: number): string {
  const dt = dateFromIso(iso);
  dt.setDate(dt.getDate() + days);
  return isoFromParts(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
}

export function diffDays(fromIso: string, toIso: string): number {
  const a = dateFromIso(fromIso).getTime();
  const b = dateFromIso(toIso).getTime();
  return Math.round((b - a) / 86_400_000);
}

export function toIso(jy: number, jm: number, jd: number): string {
  const g = toGregorian(jy, jm, jd);
  return isoFromParts(g.gy, g.gm, g.gd);
}

export function fromIso(iso: string): JDate {
  const { y, m, d } = partsFromIso(iso);
  return toJalaali(y, m, d);
}

/** شنبه = ۰ … جمعه = ۶ */
export function weekdaySat0(iso: string): number {
  return (dateFromIso(iso).getDay() + 1) % 7;
}

export function formatJalali(iso: string, withWeekday = false): string {
  const j = fromIso(iso);
  const body = `${faDigits(j.jd)} ${MONTHS[j.jm - 1]} ${faDigits(j.jy)}`;
  if (!withWeekday) return body;
  return `${WEEK_FULL[weekdaySat0(iso)]} ${body}`;
}

export function formatJalaliShort(iso: string): string {
  const j = fromIso(iso);
  return `${faDigits(j.jd)} ${MONTHS[j.jm - 1]}`;
}

export type GridCell = { jd: number | null; iso: string | null };

export function monthGrid(jy: number, jm: number): GridCell[] {
  const len = monthLength(jy, jm);
  const lead = weekdaySat0(toIso(jy, jm, 1));
  const cells: GridCell[] = [];
  for (let i = 0; i < lead; i += 1) cells.push({ jd: null, iso: null });
  for (let d = 1; d <= len; d += 1) cells.push({ jd: d, iso: toIso(jy, jm, d) });
  while (cells.length % 7 !== 0) cells.push({ jd: null, iso: null });
  return cells;
}

export function dueLabel(due: string, today: string): { text: string; urgent: boolean } {
  const d = diffDays(today, due);
  if (d < 0) {
    const n = Math.abs(d);
    return { text: n === 1 ? "۱ روز گذشته" : `${faDigits(n)} روز گذشته`, urgent: true };
  }
  if (d === 0) return { text: "سررسید امروز", urgent: true };
  if (d === 1) return { text: "فردا", urgent: false };
  return { text: `${faDigits(d)} روز مانده`, urgent: false };
}
