import { addDays, diffDays, fromIso, todayIso } from "./dates";

export type Kind = "payable" | "receivable";
export type Status = "pending" | "cleared" | "bounced";
export type Profile = "STRICT" | "STANDARD" | "LIGHT";

export type Check = {
  id: string;
  kind: Kind;
  amount: number;
  due: string;
  party: string;
  sayadi: string;
  bank: string;
  note: string;
  status: Status;
  profile: Profile;
  snoozeUntil: string | null;
  createdAt: string;
};

export type Settings = {
  threshold: number;
  quietStart: string;
  quietEnd: string;
  remindAt: string;
};

export const DEFAULT_SETTINGS: Settings = {
  threshold: 20_000_000,
  quietStart: "22:00",
  quietEnd: "08:00",
  remindAt: "09:00",
};

export const PROFILE_OFFSETS: Record<Profile, number[]> = {
  STRICT: [7, 3, 1, 0],
  STANDARD: [3, 1, 0],
  LIGHT: [1, 0],
};

export const KIND_LABEL: Record<Kind, string> = {
  payable: "پرداختی",
  receivable: "دریافتی",
};

export const STATUS_LABEL: Record<Status, string> = {
  pending: "در جریان",
  cleared: "پاس‌شده",
  bounced: "برگشتی",
};

export const PROFILE_LABEL: Record<Profile, string> = {
  STRICT: "حساس",
  STANDARD: "استاندارد",
  LIGHT: "سبک",
};

export const PROFILE_HINT: Record<Profile, string> = {
  STRICT: "۷، ۳ و ۱ روز قبل + روز سررسید",
  STANDARD: "۳ و ۱ روز قبل + روز سررسید",
  LIGHT: "۱ روز قبل + روز سررسید",
};

export const BANKS = [
  "بانک ملت",
  "بانک ملی",
  "بانک صادرات",
  "بانک تجارت",
  "بانک پاسارگاد",
  "بانک سامان",
  "بانک پارسیان",
  "بانک مسکن",
];

export function reminderOffsets(
  check: Pick<Check, "kind" | "profile" | "amount">,
  threshold: number,
): number[] {
  let offsets = [...PROFILE_OFFSETS[check.profile]];
  if (check.kind === "receivable") {
    offsets = offsets.filter((d) => d <= 3);
    if (check.profile !== "LIGHT" && !offsets.includes(3)) offsets.unshift(3);
  }
  if (check.amount < threshold) offsets = offsets.filter((d) => d !== 7);
  if (!offsets.includes(0)) offsets.push(0);
  return [...new Set(offsets)].sort((a, b) => b - a);
}

export type Fire = { date: string; offset: number | null; snooze: boolean };

/** تاریخ‌های واقعی اعلان، با اعمال پروفایل، نوع چک، آستانه مبلغ و به‌تعویق. */
export function plannedFires(check: Check, settings: Settings): Fire[] {
  if (check.status !== "pending") return [];
  const offsets = reminderOffsets(check, settings.threshold);
  const map = new Map<string, Fire>();
  for (const offset of offsets) {
    const date = addDays(check.due, -offset);
    if (check.snoozeUntil && date < check.snoozeUntil) continue;
    map.set(date, { date, offset, snooze: false });
  }
  if (check.snoozeUntil) {
    const existing = map.get(check.snoozeUntil);
    map.set(check.snoozeUntil, {
      date: check.snoozeUntil,
      offset: existing?.offset ?? null,
      snooze: true,
    });
  }
  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function nextFire(check: Check, settings: Settings, today: string): Fire | null {
  return plannedFires(check, settings).find((f) => f.date >= today) ?? null;
}

export function snoozeTarget(check: Check, settings: Settings, today: string): string {
  const upcoming = plannedFires(check, settings).filter((f) => f.date > today && !f.snooze);
  return upcoming[0]?.date ?? addDays(today, 1);
}

export function inNextDays(due: string, today: string, days: number): boolean {
  const d = diffDays(today, due);
  return d >= 0 && d < days;
}

export function skippedSevenDay(check: Check, settings: Settings): string | null {
  const full = PROFILE_OFFSETS[check.profile];
  if (!full.includes(7)) return null;
  if (check.kind === "receivable") return "دریافتی از ۳ روز قبل یادآوری می‌شود، نه ۷ روز.";
  if (check.amount < settings.threshold) return "مبلغ زیر آستانه است؛ هشدار ۷ روز خاموش شد.";
  return null;
}

export function minutesOf(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

export function inQuietHours(now: Date, settings: Settings): boolean {
  const cur = now.getHours() * 60 + now.getMinutes();
  const start = minutesOf(settings.quietStart);
  const end = minutesOf(settings.quietEnd);
  if (start === end) return false;
  if (start < end) return cur >= start && cur < end;
  return cur >= start || cur < end;
}

export function remindClock(settings: Settings, now = new Date()): { at: string; deferred: boolean } {
  if (!inQuietHours(now, settings)) return { at: settings.remindAt, deferred: false };
  return { at: settings.quietEnd, deferred: true };
}

function check(partial: Omit<Check, "id" | "createdAt" | "sayadi" | "bank" | "note" | "snoozeUntil" | "status"> & Partial<Check>): Check {
  return {
    sayadi: "",
    bank: "",
    note: "",
    status: "pending",
    snoozeUntil: null,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...partial,
  };
}

export function sampleChecks(today = todayIso()): Check[] {
  return [
    check({
      kind: "payable",
      amount: 245_000_000,
      due: today,
      party: "شرکت آریا سازه",
      bank: "بانک ملت",
      profile: "STRICT",
      sayadi: "6037991745208811",
      note: "پیش‌پرداخت اسکلت فاز ۲",
    }),
    check({
      kind: "receivable",
      amount: 86_500_000,
      due: addDays(today, 1),
      party: "بازرگانی سپهر",
      bank: "بانک پاسارگاد",
      profile: "STANDARD",
      sayadi: "6219861044332209",
      note: "فاکتور دی ماه",
    }),
    check({
      kind: "payable",
      amount: 12_000_000,
      due: addDays(today, 2),
      party: "کارگاه چوب‌یار",
      bank: "بانک صادرات",
      profile: "LIGHT",
      sayadi: "6037692288110044",
    }),
    check({
      kind: "payable",
      amount: 310_000_000,
      due: addDays(today, 3),
      party: "علی رضایی",
      bank: "بانک ملی",
      profile: "STRICT",
      sayadi: "6037998811223344",
      note: "تسویه سوله",
    }),
    check({
      kind: "receivable",
      amount: 54_000_000,
      due: addDays(today, 5),
      party: "فروشگاه نقره‌ای",
      bank: "بانک سامان",
      profile: "STANDARD",
      sayadi: "6219865500112233",
    }),
    check({
      kind: "payable",
      amount: 8_750_000,
      due: addDays(today, 6),
      party: "تعمیرگاه پارس‌موتور",
      bank: "بانک تجارت",
      profile: "STANDARD",
      sayadi: "6273531900288177",
    }),
    check({
      kind: "payable",
      amount: 120_000_000,
      due: addDays(today, 11),
      party: "شرکت رهپویان داده",
      bank: "بانک ملت",
      profile: "STRICT",
      sayadi: "6037994411009283",
      note: "تمدید پشتیبانی",
    }),
    check({
      kind: "receivable",
      amount: 40_000_000,
      due: addDays(today, 18),
      party: "مهدی کرمی",
      bank: "بانک ملی",
      profile: "LIGHT",
      sayadi: "6037992200456712",
    }),
    check({
      kind: "payable",
      amount: 15_000_000,
      due: addDays(today, -4),
      party: "چاپخانه نقش",
      bank: "بانک صادرات",
      profile: "STANDARD",
      status: "cleared",
      sayadi: "6037691002003004",
    }),
    check({
      kind: "receivable",
      amount: 22_000_000,
      due: addDays(today, -12),
      party: "گالری خط",
      bank: "بانک پاسارگاد",
      profile: "LIGHT",
      status: "bounced",
      sayadi: "6219867788001122",
      note: "برگشت به علت کسری حساب",
    }),
  ];
}

export type Draft = {
  kind: Kind;
  amount: string;
  jy: number;
  jm: number;
  jd: number;
  party: string;
  sayadi: string;
  bank: string;
  note: string;
  profile: Profile;
};

export function emptyDraft(today = todayIso()): Draft {
  const j = fromIso(addDays(today, 3));
  return {
    kind: "payable",
    amount: "",
    jy: j.jy,
    jm: j.jm,
    jd: j.jd,
    party: "",
    sayadi: "",
    bank: "",
    note: "",
    profile: "STANDARD",
  };
}
