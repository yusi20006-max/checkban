import { create } from "zustand";
import { latinDigits, toIso, todayIso, addDays } from "./dates";
import {
  DEFAULT_SETTINGS,
  type Check,
  type Draft,
  type Settings,
  type Status,
  sampleChecks,
  snoozeTarget,
} from "./model";

const KEY = "yadavar-check-v1";

type Snapshot = { version: 1; checks: Check[]; settings: Settings };

type State = {
  checks: Check[];
  settings: Settings;
  ready: boolean;
  hydrate: () => void;
  addDraft: (draft: Draft) => string | null;
  setStatus: (id: string, status: Status) => void;
  snoozeNext: (id: string) => void;
  snoozeTomorrow: (id: string) => void;
  remove: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  replaceAll: (checks: Check[], settings?: Settings) => void;
  resetSample: () => void;
  exportJson: () => string;
  exportCsv: () => string;
  importJson: (raw: string) => { ok: true; count: number } | { ok: false; error: string };
};

function persist(checks: Check[], settings: Settings) {
  if (typeof localStorage === "undefined") return;
  const snap: Snapshot = { version: 1, checks, settings };
  localStorage.setItem(KEY, JSON.stringify(snap));
}

function isKind(v: unknown): v is Check["kind"] {
  return v === "payable" || v === "receivable";
}
function isStatus(v: unknown): v is Status {
  return v === "pending" || v === "cleared" || v === "bounced";
}
function isProfile(v: unknown): v is Check["profile"] {
  return v === "STRICT" || v === "STANDARD" || v === "LIGHT";
}

function coerceCheck(value: unknown): Check | null {
  if (!value || typeof value !== "object") return null;
  const o = value as Record<string, unknown>;
  if (typeof o.id !== "string" || !isKind(o.kind) || typeof o.amount !== "number") return null;
  if (typeof o.due !== "string" || typeof o.party !== "string") return null;
  return {
    id: o.id,
    kind: o.kind,
    amount: Math.max(0, Math.round(o.amount)),
    due: o.due,
    party: o.party,
    sayadi: typeof o.sayadi === "string" ? o.sayadi : "",
    bank: typeof o.bank === "string" ? o.bank : "",
    note: typeof o.note === "string" ? o.note : "",
    status: isStatus(o.status) ? o.status : "pending",
    profile: isProfile(o.profile) ? o.profile : "STANDARD",
    snoozeUntil: typeof o.snoozeUntil === "string" ? o.snoozeUntil : null,
    createdAt: typeof o.createdAt === "string" ? o.createdAt : new Date().toISOString(),
  };
}

function parseAmount(raw: string): number {
  const digits = latinDigits(raw).replace(/[^\d]/g, "");
  if (!digits) return 0;
  return Number(digits);
}

export const useYadavar = create<State>((set, get) => ({
  checks: [],
  settings: DEFAULT_SETTINGS,
  ready: false,
  hydrate: () => {
    if (get().ready) return;
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        const checks = sampleChecks();
        set({ checks, settings: DEFAULT_SETTINGS, ready: true });
        persist(checks, DEFAULT_SETTINGS);
        return;
      }
      const parsed = JSON.parse(raw) as Partial<Snapshot>;
      const checks = Array.isArray(parsed.checks)
        ? parsed.checks.map(coerceCheck).filter((c): c is Check => c !== null)
        : sampleChecks();
      const settings = { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) };
      set({ checks, settings, ready: true });
    } catch {
      const checks = sampleChecks();
      set({ checks, settings: DEFAULT_SETTINGS, ready: true });
    }
  },
  addDraft: (draft) => {
    const amount = parseAmount(draft.amount);
    const party = draft.party.trim();
    if (amount <= 0 || !party) return null;
    const item: Check = {
      id: crypto.randomUUID(),
      kind: draft.kind,
      amount,
      due: toIso(draft.jy, draft.jm, draft.jd),
      party,
      sayadi: latinDigits(draft.sayadi).replace(/[^\d]/g, ""),
      bank: draft.bank.trim(),
      note: draft.note.trim(),
      status: "pending",
      profile: draft.profile,
      snoozeUntil: null,
      createdAt: new Date().toISOString(),
    };
    const checks = [...get().checks, item];
    const settings = get().settings;
    set({ checks });
    persist(checks, settings);
    return item.id;
  },
  setStatus: (id, status) => {
    const checks = get().checks.map((c) =>
      c.id === id ? { ...c, status, snoozeUntil: status === "pending" ? c.snoozeUntil : null } : c,
    );
    set({ checks });
    persist(checks, get().settings);
  },
  snoozeNext: (id) => {
    const today = todayIso();
    const checks = get().checks.map((c) => {
      if (c.id !== id || c.status !== "pending") return c;
      return { ...c, snoozeUntil: snoozeTarget(c, get().settings, today) };
    });
    set({ checks });
    persist(checks, get().settings);
  },
  snoozeTomorrow: (id) => {
    const until = addDays(todayIso(), 1);
    const checks = get().checks.map((c) => (c.id === id && c.status === "pending" ? { ...c, snoozeUntil: until } : c));
    set({ checks });
    persist(checks, get().settings);
  },
  remove: (id) => {
    const checks = get().checks.filter((c) => c.id !== id);
    set({ checks });
    persist(checks, get().settings);
  },
  updateSettings: (patch) => {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    persist(get().checks, settings);
  },
  replaceAll: (checks, settings) => {
    const next = settings ?? get().settings;
    set({ checks, settings: next });
    persist(checks, next);
  },
  resetSample: () => {
    const checks = sampleChecks();
    const settings = DEFAULT_SETTINGS;
    set({ checks, settings });
    persist(checks, settings);
  },
  exportJson: () => {
    const snap: Snapshot = { version: 1, checks: get().checks, settings: get().settings };
    return JSON.stringify(snap, null, 2);
  },
  exportCsv: () => {
    const header = ["id", "kind", "status", "amount", "due", "party", "sayadi", "bank", "profile", "note"];
    const rows = get().checks.map((c) =>
      [c.id, c.kind, c.status, String(c.amount), c.due, c.party, c.sayadi, c.bank, c.profile, c.note]
        .map(csvCell)
        .join(","),
    );
    return `\uFEFF${header.join(",")}\n${rows.join("\n")}\n`;
  },
  importJson: (raw) => {
    try {
      const parsed = JSON.parse(raw) as unknown;
      const bag = Array.isArray(parsed)
        ? { checks: parsed, settings: undefined }
        : (parsed as { checks?: unknown; settings?: Partial<Settings> });
      if (!Array.isArray(bag.checks)) return { ok: false, error: "فایل بکاپ ساختار چک‌ها را ندارد." };
      const checks = bag.checks.map(coerceCheck).filter((c): c is Check => c !== null);
      if (checks.length === 0) return { ok: false, error: "هیچ چک معتبری در فایل نبود." };
      const settings = bag.settings ? { ...DEFAULT_SETTINGS, ...bag.settings } : get().settings;
      set({ checks, settings });
      persist(checks, settings);
      return { ok: true, count: checks.length };
    } catch {
      return { ok: false, error: "فایل JSON خوانده نشد." };
    }
  },
}));

function csvCell(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function downloadText(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
