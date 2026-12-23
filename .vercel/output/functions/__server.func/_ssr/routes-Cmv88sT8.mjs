import { r as __toESM } from "../_runtime.mjs";
import { Gt as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Plus, c as ChevronRight, d as Bell, i as Search, l as ChevronLeft, o as List, r as Settings, s as LayoutDashboard, t as X, u as CalendarDays } from "../_libs/lucide-react.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { t as create } from "../_libs/zustand.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-Cmv88sT8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function div(a, b) {
	return Math.trunc(a / b);
}
function mod(a, b) {
	return a - Math.trunc(a / b) * b;
}
function jalCal(jy) {
	const breaks = [
		-61,
		9,
		38,
		199,
		426,
		686,
		756,
		818,
		1111,
		1181,
		1210,
		1635,
		2060,
		2097,
		2192,
		2262,
		2324,
		2394,
		2456,
		3178
	];
	const bl = breaks.length;
	const gy = jy + 621;
	let leapJ = -14;
	let jp = breaks[0];
	let jump = 0;
	let jm;
	if (jy < jp || jy >= breaks[bl - 1]) throw new Error("Invalid Jalaali year " + jy);
	for (let i = 1; i < bl; i += 1) {
		jm = breaks[i];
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
	return {
		leap,
		gy,
		march
	};
}
function g2d(gy, gm, gd) {
	let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
	d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
	return d;
}
function d2g(jdn) {
	let j = 4 * jdn + 0x84e7d5f;
	j = j + div(div(4 * jdn + 0xaeb3908, 146097) * 3, 4) * 4 - 3908;
	const i = div(mod(j, 1461), 4) * 5 + 308;
	const gd = div(mod(i, 153), 5) + 1;
	const gm = mod(div(i, 153), 12) + 1;
	return {
		gy: div(j, 1461) - 100100 + div(8 - gm, 6),
		gm,
		gd
	};
}
function j2d(jy, jm, jd) {
	const r = jalCal(jy);
	return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}
function d2j(jdn) {
	const gy = d2g(jdn).gy;
	let jy = gy - 621;
	const r = jalCal(jy);
	let k = jdn - g2d(gy, 3, r.march);
	let jm;
	let jd;
	if (k >= 0) {
		if (k <= 185) {
			jm = 1 + div(k, 31);
			jd = mod(k, 31) + 1;
			return {
				jy,
				jm,
				jd
			};
		}
		k -= 186;
	} else {
		jy -= 1;
		k += 179;
		if (r.leap === 1) k += 1;
	}
	jm = 7 + div(k, 30);
	jd = mod(k, 30) + 1;
	return {
		jy,
		jm,
		jd
	};
}
function toJalaali(gy, gm, gd) {
	return d2j(g2d(gy, gm, gd));
}
function toGregorian(jy, jm, jd) {
	return d2g(j2d(jy, jm, jd));
}
function isLeapJalaaliYear(jy) {
	return jalCal(jy).leap === 0;
}
function monthLength(jy, jm) {
	if (jm <= 6) return 31;
	if (jm <= 11) return 30;
	return isLeapJalaaliYear(jy) ? 30 : 29;
}
var MONTHS = [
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
	"اسفند"
];
var WEEK_SHORT = [
	"ش",
	"ی",
	"د",
	"س",
	"چ",
	"پ",
	"ج"
];
var WEEK_FULL = [
	"شنبه",
	"یکشنبه",
	"دوشنبه",
	"سه‌شنبه",
	"چهارشنبه",
	"پنجشنبه",
	"جمعه"
];
var FA = "۰۱۲۳۴۵۶۷۸۹";
function faDigits(value) {
	return String(value).replace(/\d/g, (d) => FA[Number(d)] ?? d);
}
function formatGrouped(n) {
	return new Intl.NumberFormat("fa-IR").format(Math.round(n));
}
function latinDigits(value) {
	return value.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}
function pad(n) {
	return String(n).padStart(2, "0");
}
function isoFromParts(y, m, d) {
	return `${y}-${pad(m)}-${pad(d)}`;
}
function partsFromIso(iso) {
	const [y, m, d] = iso.split("-").map(Number);
	return {
		y: y ?? 1970,
		m: m ?? 1,
		d: d ?? 1
	};
}
function dateFromIso(iso) {
	const { y, m, d } = partsFromIso(iso);
	return new Date(y, m - 1, d);
}
function todayIso(now = /* @__PURE__ */ new Date()) {
	return isoFromParts(now.getFullYear(), now.getMonth() + 1, now.getDate());
}
function addDays(iso, days) {
	const dt = dateFromIso(iso);
	dt.setDate(dt.getDate() + days);
	return isoFromParts(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
}
function diffDays(fromIso, toIso) {
	const a = dateFromIso(fromIso).getTime();
	const b = dateFromIso(toIso).getTime();
	return Math.round((b - a) / 864e5);
}
function toIso(jy, jm, jd) {
	const g = toGregorian(jy, jm, jd);
	return isoFromParts(g.gy, g.gm, g.gd);
}
function fromIso(iso) {
	const { y, m, d } = partsFromIso(iso);
	return toJalaali(y, m, d);
}
/** شنبه = ۰ … جمعه = ۶ */
function weekdaySat0(iso) {
	return (dateFromIso(iso).getDay() + 1) % 7;
}
function formatJalali(iso, withWeekday = false) {
	const j = fromIso(iso);
	const body = `${faDigits(j.jd)} ${MONTHS[j.jm - 1]} ${faDigits(j.jy)}`;
	if (!withWeekday) return body;
	return `${WEEK_FULL[weekdaySat0(iso)]} ${body}`;
}
function formatJalaliShort(iso) {
	const j = fromIso(iso);
	return `${faDigits(j.jd)} ${MONTHS[j.jm - 1]}`;
}
function monthGrid(jy, jm) {
	const len = monthLength(jy, jm);
	const lead = weekdaySat0(toIso(jy, jm, 1));
	const cells = [];
	for (let i = 0; i < lead; i += 1) cells.push({
		jd: null,
		iso: null
	});
	for (let d = 1; d <= len; d += 1) cells.push({
		jd: d,
		iso: toIso(jy, jm, d)
	});
	while (cells.length % 7 !== 0) cells.push({
		jd: null,
		iso: null
	});
	return cells;
}
function dueLabel(due, today) {
	const d = diffDays(today, due);
	if (d < 0) {
		const n = Math.abs(d);
		return {
			text: n === 1 ? "۱ روز گذشته" : `${faDigits(n)} روز گذشته`,
			urgent: true
		};
	}
	if (d === 0) return {
		text: "سررسید امروز",
		urgent: true
	};
	if (d === 1) return {
		text: "فردا",
		urgent: false
	};
	return {
		text: `${faDigits(d)} روز مانده`,
		urgent: false
	};
}
var DEFAULT_SETTINGS = {
	threshold: 2e7,
	quietStart: "22:00",
	quietEnd: "08:00",
	remindAt: "09:00"
};
var PROFILE_OFFSETS = {
	STRICT: [
		7,
		3,
		1,
		0
	],
	STANDARD: [
		3,
		1,
		0
	],
	LIGHT: [1, 0]
};
var KIND_LABEL = {
	payable: "پرداختی",
	receivable: "دریافتی"
};
var STATUS_LABEL = {
	pending: "در جریان",
	cleared: "پاس‌شده",
	bounced: "برگشتی"
};
var PROFILE_LABEL = {
	STRICT: "حساس",
	STANDARD: "استاندارد",
	LIGHT: "سبک"
};
var PROFILE_HINT = {
	STRICT: "۷، ۳ و ۱ روز قبل + روز سررسید",
	STANDARD: "۳ و ۱ روز قبل + روز سررسید",
	LIGHT: "۱ روز قبل + روز سررسید"
};
var BANKS = [
	"بانک ملت",
	"بانک ملی",
	"بانک صادرات",
	"بانک تجارت",
	"بانک پاسارگاد",
	"بانک سامان",
	"بانک پارسیان",
	"بانک مسکن"
];
function reminderOffsets(check, threshold) {
	let offsets = [...PROFILE_OFFSETS[check.profile]];
	if (check.kind === "receivable") {
		offsets = offsets.filter((d) => d <= 3);
		if (check.profile !== "LIGHT" && !offsets.includes(3)) offsets.unshift(3);
	}
	if (check.amount < threshold) offsets = offsets.filter((d) => d !== 7);
	if (!offsets.includes(0)) offsets.push(0);
	return [...new Set(offsets)].sort((a, b) => b - a);
}
/** تاریخ‌های واقعی اعلان، با اعمال پروفایل، نوع چک، آستانه مبلغ و به‌تعویق. */
function plannedFires(check, settings) {
	if (check.status !== "pending") return [];
	const offsets = reminderOffsets(check, settings.threshold);
	const map = /* @__PURE__ */ new Map();
	for (const offset of offsets) {
		const date = addDays(check.due, -offset);
		if (check.snoozeUntil && date < check.snoozeUntil) continue;
		map.set(date, {
			date,
			offset,
			snooze: false
		});
	}
	if (check.snoozeUntil) {
		const existing = map.get(check.snoozeUntil);
		map.set(check.snoozeUntil, {
			date: check.snoozeUntil,
			offset: existing?.offset ?? null,
			snooze: true
		});
	}
	return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
}
function nextFire(check, settings, today) {
	return plannedFires(check, settings).find((f) => f.date >= today) ?? null;
}
function snoozeTarget(check, settings, today) {
	return plannedFires(check, settings).filter((f) => f.date > today && !f.snooze)[0]?.date ?? addDays(today, 1);
}
function inNextDays(due, today, days) {
	const d = diffDays(today, due);
	return d >= 0 && d < days;
}
function skippedSevenDay(check, settings) {
	if (!PROFILE_OFFSETS[check.profile].includes(7)) return null;
	if (check.kind === "receivable") return "دریافتی از ۳ روز قبل یادآوری می‌شود، نه ۷ روز.";
	if (check.amount < settings.threshold) return "مبلغ زیر آستانه است؛ هشدار ۷ روز خاموش شد.";
	return null;
}
function minutesOf(hhmm) {
	const [h, m] = hhmm.split(":").map(Number);
	return (h ?? 0) * 60 + (m ?? 0);
}
function inQuietHours(now, settings) {
	const cur = now.getHours() * 60 + now.getMinutes();
	const start = minutesOf(settings.quietStart);
	const end = minutesOf(settings.quietEnd);
	if (start === end) return false;
	if (start < end) return cur >= start && cur < end;
	return cur >= start || cur < end;
}
function remindClock(settings, now = /* @__PURE__ */ new Date()) {
	if (!inQuietHours(now, settings)) return {
		at: settings.remindAt,
		deferred: false
	};
	return {
		at: settings.quietEnd,
		deferred: true
	};
}
function check(partial) {
	return {
		sayadi: "",
		bank: "",
		note: "",
		status: "pending",
		snoozeUntil: null,
		id: crypto.randomUUID(),
		createdAt: (/* @__PURE__ */ new Date()).toISOString(),
		...partial
	};
}
function sampleChecks(today = todayIso()) {
	return [
		check({
			kind: "payable",
			amount: 245e6,
			due: today,
			party: "شرکت آریا سازه",
			bank: "بانک ملت",
			profile: "STRICT",
			sayadi: "6037991745208811",
			note: "پیش‌پرداخت اسکلت فاز ۲"
		}),
		check({
			kind: "receivable",
			amount: 865e5,
			due: addDays(today, 1),
			party: "بازرگانی سپهر",
			bank: "بانک پاسارگاد",
			profile: "STANDARD",
			sayadi: "6219861044332209",
			note: "فاکتور دی ماه"
		}),
		check({
			kind: "payable",
			amount: 12e6,
			due: addDays(today, 2),
			party: "کارگاه چوب‌یار",
			bank: "بانک صادرات",
			profile: "LIGHT",
			sayadi: "6037692288110044"
		}),
		check({
			kind: "payable",
			amount: 31e7,
			due: addDays(today, 3),
			party: "علی رضایی",
			bank: "بانک ملی",
			profile: "STRICT",
			sayadi: "6037998811223344",
			note: "تسویه سوله"
		}),
		check({
			kind: "receivable",
			amount: 54e6,
			due: addDays(today, 5),
			party: "فروشگاه نقره‌ای",
			bank: "بانک سامان",
			profile: "STANDARD",
			sayadi: "6219865500112233"
		}),
		check({
			kind: "payable",
			amount: 875e4,
			due: addDays(today, 6),
			party: "تعمیرگاه پارس‌موتور",
			bank: "بانک تجارت",
			profile: "STANDARD",
			sayadi: "6273531900288177"
		}),
		check({
			kind: "payable",
			amount: 12e7,
			due: addDays(today, 11),
			party: "شرکت رهپویان داده",
			bank: "بانک ملت",
			profile: "STRICT",
			sayadi: "6037994411009283",
			note: "تمدید پشتیبانی"
		}),
		check({
			kind: "receivable",
			amount: 4e7,
			due: addDays(today, 18),
			party: "مهدی کرمی",
			bank: "بانک ملی",
			profile: "LIGHT",
			sayadi: "6037992200456712"
		}),
		check({
			kind: "payable",
			amount: 15e6,
			due: addDays(today, -4),
			party: "چاپخانه نقش",
			bank: "بانک صادرات",
			profile: "STANDARD",
			status: "cleared",
			sayadi: "6037691002003004"
		}),
		check({
			kind: "receivable",
			amount: 22e6,
			due: addDays(today, -12),
			party: "گالری خط",
			bank: "بانک پاسارگاد",
			profile: "LIGHT",
			status: "bounced",
			sayadi: "6219867788001122",
			note: "برگشت به علت کسری حساب"
		})
	];
}
function emptyDraft(today = todayIso()) {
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
		profile: "STANDARD"
	};
}
var KEY = "yadavar-check-v1";
function persist(checks, settings) {
	if (typeof localStorage === "undefined") return;
	const snap = {
		version: 1,
		checks,
		settings
	};
	localStorage.setItem(KEY, JSON.stringify(snap));
}
function isKind(v) {
	return v === "payable" || v === "receivable";
}
function isStatus(v) {
	return v === "pending" || v === "cleared" || v === "bounced";
}
function isProfile(v) {
	return v === "STRICT" || v === "STANDARD" || v === "LIGHT";
}
function coerceCheck(value) {
	if (!value || typeof value !== "object") return null;
	const o = value;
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
		createdAt: typeof o.createdAt === "string" ? o.createdAt : (/* @__PURE__ */ new Date()).toISOString()
	};
}
function parseAmount(raw) {
	const digits = latinDigits(raw).replace(/[^\d]/g, "");
	if (!digits) return 0;
	return Number(digits);
}
var useYadavar = create((set, get) => ({
	checks: [],
	settings: DEFAULT_SETTINGS,
	ready: false,
	hydrate: () => {
		if (get().ready) return;
		try {
			const raw = localStorage.getItem(KEY);
			if (!raw) {
				const checks = sampleChecks();
				set({
					checks,
					settings: DEFAULT_SETTINGS,
					ready: true
				});
				persist(checks, DEFAULT_SETTINGS);
				return;
			}
			const parsed = JSON.parse(raw);
			set({
				checks: Array.isArray(parsed.checks) ? parsed.checks.map(coerceCheck).filter((c) => c !== null) : sampleChecks(),
				settings: {
					...DEFAULT_SETTINGS,
					...parsed.settings ?? {}
				},
				ready: true
			});
		} catch {
			set({
				checks: sampleChecks(),
				settings: DEFAULT_SETTINGS,
				ready: true
			});
		}
	},
	addDraft: (draft) => {
		const amount = parseAmount(draft.amount);
		const party = draft.party.trim();
		if (amount <= 0 || !party) return null;
		const item = {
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
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		const checks = [...get().checks, item];
		const settings = get().settings;
		set({ checks });
		persist(checks, settings);
		return item.id;
	},
	setStatus: (id, status) => {
		const checks = get().checks.map((c) => c.id === id ? {
			...c,
			status,
			snoozeUntil: status === "pending" ? c.snoozeUntil : null
		} : c);
		set({ checks });
		persist(checks, get().settings);
	},
	snoozeNext: (id) => {
		const today = todayIso();
		const checks = get().checks.map((c) => {
			if (c.id !== id || c.status !== "pending") return c;
			return {
				...c,
				snoozeUntil: snoozeTarget(c, get().settings, today)
			};
		});
		set({ checks });
		persist(checks, get().settings);
	},
	snoozeTomorrow: (id) => {
		const until = addDays(todayIso(), 1);
		const checks = get().checks.map((c) => c.id === id && c.status === "pending" ? {
			...c,
			snoozeUntil: until
		} : c);
		set({ checks });
		persist(checks, get().settings);
	},
	remove: (id) => {
		const checks = get().checks.filter((c) => c.id !== id);
		set({ checks });
		persist(checks, get().settings);
	},
	updateSettings: (patch) => {
		const settings = {
			...get().settings,
			...patch
		};
		set({ settings });
		persist(get().checks, settings);
	},
	replaceAll: (checks, settings) => {
		const next = settings ?? get().settings;
		set({
			checks,
			settings: next
		});
		persist(checks, next);
	},
	resetSample: () => {
		const checks = sampleChecks();
		const settings = DEFAULT_SETTINGS;
		set({
			checks,
			settings
		});
		persist(checks, settings);
	},
	exportJson: () => {
		const snap = {
			version: 1,
			checks: get().checks,
			settings: get().settings
		};
		return JSON.stringify(snap, null, 2);
	},
	exportCsv: () => {
		const header = [
			"id",
			"kind",
			"status",
			"amount",
			"due",
			"party",
			"sayadi",
			"bank",
			"profile",
			"note"
		];
		const rows = get().checks.map((c) => [
			c.id,
			c.kind,
			c.status,
			String(c.amount),
			c.due,
			c.party,
			c.sayadi,
			c.bank,
			c.profile,
			c.note
		].map(csvCell).join(","));
		return `\uFEFF${header.join(",")}\n${rows.join("\n")}\n`;
	},
	importJson: (raw) => {
		try {
			const parsed = JSON.parse(raw);
			const bag = Array.isArray(parsed) ? {
				checks: parsed,
				settings: void 0
			} : parsed;
			if (!Array.isArray(bag.checks)) return {
				ok: false,
				error: "فایل بکاپ ساختار چک‌ها را ندارد."
			};
			const checks = bag.checks.map(coerceCheck).filter((c) => c !== null);
			if (checks.length === 0) return {
				ok: false,
				error: "هیچ چک معتبری در فایل نبود."
			};
			const settings = bag.settings ? {
				...DEFAULT_SETTINGS,
				...bag.settings
			} : get().settings;
			set({
				checks,
				settings
			});
			persist(checks, settings);
			return {
				ok: true,
				count: checks.length
			};
		} catch {
			return {
				ok: false,
				error: "فایل JSON خوانده نشد."
			};
		}
	}
}));
function csvCell(value) {
	if (/[",\n]/.test(value)) return `"${value.replace(/"/g, "\"\"")}"`;
	return value;
}
function downloadText(filename, content, type) {
	const blob = new Blob([content], { type });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
function Money({ amount, className = "", unit = true }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `tnum ${className}`,
		children: [formatGrouped(amount), unit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "ms-1 text-xs font-medium text-muted",
			children: "تومان"
		}) : null]
	});
}
function KindMark({ kind }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${kind === "payable" ? "bg-pay-soft text-pay" : "bg-rec-soft text-rec"}`,
		children: KIND_LABEL[kind]
	});
}
function StatusMark({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${{
			pending: "bg-chip text-ink",
			cleared: "bg-chip text-muted",
			bounced: "bg-alert-soft text-alert"
		}[status]}`,
		children: STATUS_LABEL[status]
	});
}
function IconButton({ label, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": label,
		onClick,
		className: "grid size-11 place-items-center rounded-full border border-line bg-surface text-ink",
		children
	});
}
function Sheet({ title, onClose, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-40 flex items-end justify-center bg-ink/40",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "dialog",
			"aria-modal": "true",
			"aria-label": title,
			className: "max-h-dvh w-full max-w-md overflow-y-auto rounded-t-3xl border border-line bg-surface",
			onClick: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-base font-bold",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "grid size-11 place-items-center rounded-full text-muted",
					"aria-label": "بستن",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-4 py-4",
				children
			})]
		})
	});
}
function Subpage({ title, onClose, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-40 flex justify-center bg-canvas",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex h-dvh w-full max-w-md flex-col bg-canvas",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center gap-1 border-b border-line bg-surface px-2 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "grid size-11 place-items-center",
					"aria-label": "بازگشت",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-base font-bold",
					children: title
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 overflow-y-auto px-4 py-4",
				children
			})]
		})
	});
}
function CalendarView({ onOpen }) {
	const checks = useYadavar((s) => s.checks);
	const today = todayIso();
	const now = fromIso(today);
	const [cursor, setCursor] = (0, import_react.useState)({
		jy: now.jy,
		jm: now.jm
	});
	const [selected, setSelected] = (0, import_react.useState)(today);
	const cells = (0, import_react.useMemo)(() => monthGrid(cursor.jy, cursor.jm), [cursor]);
	const byDay = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const check of checks) {
			const list = map.get(check.due) ?? [];
			list.push(check);
			map.set(check.due, list);
		}
		return map;
	}, [checks]);
	const dayChecks = (byDay.get(selected) ?? []).slice().sort((a, b) => a.party.localeCompare(b.party, "fa"));
	function shift(delta) {
		setCursor((c) => {
			let jm = c.jm + delta;
			let jy = c.jy;
			if (jm < 1) {
				jm = 12;
				jy -= 1;
			} else if (jm > 12) {
				jm = 1;
				jy += 1;
			}
			return {
				jy,
				jm
			};
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 pb-4 pt-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-extrabold tracking-tight",
				children: "تقویم"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 rounded-2xl border border-line bg-surface p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center justify-between",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => shift(-1),
								className: "grid size-11 place-items-center rounded-full",
								"aria-label": "ماه قبل",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-base font-bold",
								children: [
									MONTHS[cursor.jm - 1],
									" ",
									faDigits(cursor.jy)
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => shift(1),
								className: "grid size-11 place-items-center rounded-full",
								"aria-label": "ماه بعد",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-5" })
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-7 text-center text-xs text-muted",
						children: WEEK_SHORT.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "py-1",
							children: d
						}, d))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-7",
						children: cells.map((cell, i) => {
							if (!cell.iso || cell.jd == null) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-12" }, `e-${i}`);
							const list = byDay.get(cell.iso) ?? [];
							const pay = list.some((c) => c.kind === "payable" && c.status !== "bounced");
							const rec = list.some((c) => c.kind === "receivable" && c.status !== "bounced");
							const bad = list.some((c) => c.status === "bounced");
							const isToday = cell.iso === today;
							const isSel = cell.iso === selected;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelected(cell.iso),
								className: `flex h-12 flex-col items-center justify-center rounded-xl text-sm ${isSel ? "bg-ink text-on-ink" : isToday ? "font-bold text-ink" : "text-ink"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tnum leading-none",
									children: faDigits(cell.jd)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mt-1 flex h-1.5 gap-0.5",
									children: [
										pay ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: `size-1.5 rounded-full ${isSel ? "bg-pay-soft" : "bg-pay"}` }) : null,
										rec ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: `size-1.5 rounded-full ${isSel ? "bg-rec-soft" : "bg-rec"}` }) : null,
										bad ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: `size-1.5 rounded-full ${isSel ? "bg-on-ink" : "bg-alert"}` }) : null
									]
								})]
							}, cell.iso);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-center text-xs text-muted",
						children: [faDigits(monthLength(cursor.jy, cursor.jm)), " روز · نقطهٔ کهربایی پرداختی، سبز دریافتی، قرمز برگشتی"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "mb-2 mt-5 text-sm font-bold",
				children: [selected === today ? "امروز" : formatJalaliShort(selected), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ms-2 font-medium text-muted",
					children: WEEK_SHORT[weekdaySat0(selected)]
				})]
			}),
			dayChecks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface px-4 py-6 text-center text-sm text-muted",
				children: "چکی در این روز نیست."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "overflow-hidden rounded-2xl border border-line bg-surface",
				children: dayChecks.map((check, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: index ? "border-t border-line" : "",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onOpen(check.id),
						className: "flex w-full items-center justify-between gap-3 px-3 py-3 text-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-semibold",
							children: check.party
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `text-xs ${check.kind === "payable" ? "text-pay" : "text-rec"}`,
							children: [check.kind === "payable" ? "پرداختی" : "دریافتی", check.status === "bounced" ? " · برگشتی" : check.status === "cleared" ? " · پاس‌شده" : ""]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Money, {
							amount: check.amount,
							unit: false,
							className: "font-bold"
						})]
					})
				}, check.id))
			})
		]
	});
}
var FILTERS = [
	{
		id: "all",
		label: "همه"
	},
	{
		id: "payable",
		label: "پرداختی"
	},
	{
		id: "receivable",
		label: "دریافتی"
	},
	{
		id: "pending",
		label: "در جریان"
	},
	{
		id: "bounced",
		label: "برگشتی"
	}
];
function matchFilter(check, filter) {
	if (filter === "all") return true;
	if (filter === "payable" || filter === "receivable") return check.kind === filter;
	return check.status === filter;
}
function ChecksView({ onOpen }) {
	const checks = useYadavar((s) => s.checks);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [query, setQuery] = (0, import_react.useState)("");
	const today = todayIso();
	const q = latinDigits(query).trim().toLowerCase();
	const list = (0, import_react.useMemo)(() => {
		return checks.filter((c) => matchFilter(c, filter)).filter((c) => {
			if (!q) return true;
			const amount = String(c.amount);
			return c.party.toLowerCase().includes(query.trim().toLowerCase()) || amount.includes(q) || latinDigits(c.party).includes(q);
		}).slice().sort((a, b) => {
			if (a.status !== b.status) {
				const rank = (s) => s === "pending" ? 0 : s === "bounced" ? 1 : 2;
				return rank(a.status) - rank(b.status);
			}
			return a.due.localeCompare(b.due);
		});
	}, [
		checks,
		filter,
		q,
		query
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 pb-4 pt-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-extrabold tracking-tight",
				children: "همه چک‌ها"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-4 flex h-12 items-center gap-2 rounded-2xl border border-line bg-surface px-3 focus-within:border-ink",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-4 text-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: query,
					onChange: (e) => setQuery(e.target.value),
					placeholder: "طرف حساب یا مبلغ",
					className: "h-full w-full bg-transparent text-base outline-none placeholder:text-muted"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "no-scrollbar mt-3 flex gap-2 overflow-x-auto",
				children: FILTERS.map((item) => {
					const on = item.id === filter;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setFilter(item.id),
						className: `h-10 shrink-0 rounded-full px-4 text-sm font-medium ${on ? "bg-ink text-on-ink" : "border border-line bg-surface text-ink"}`,
						children: item.label
					}, item.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-xs text-muted",
				children: [new Intl.NumberFormat("fa-IR").format(list.length), " چک"]
			}),
			list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 rounded-2xl border border-line bg-surface px-4 py-8 text-center text-sm text-muted",
				children: "چکی با این فیلتر پیدا نشد."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 overflow-hidden rounded-2xl border border-line bg-surface",
				children: list.map((check, index) => {
					const label = check.status === "pending" ? dueLabel(check.due, today).text : STATUS_LABEL[check.status];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: index ? "border-t border-line" : "",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onOpen(check.id),
							className: "flex w-full items-center gap-3 px-3 py-3 text-start",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate font-semibold",
										children: check.party
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KindMark, { kind: check.kind })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mt-1 flex items-center gap-2 text-xs text-muted",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatJalaliShort(check.due) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusMark, { status: check.status }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Money, {
								amount: check.amount,
								unit: false,
								className: `shrink-0 font-bold ${check.status === "cleared" ? "text-muted" : ""}`
							})]
						})
					}, check.id);
				})
			})
		]
	});
}
function QuickAdd({ onClose }) {
	const addDraft = useYadavar((s) => s.addDraft);
	const [draft, setDraft] = (0, import_react.useState)(() => emptyDraft());
	const [more, setMore] = (0, import_react.useState)(false);
	const baseYear = fromIso(todayIso()).jy;
	const days = monthLength(draft.jy, draft.jm);
	const safeDay = Math.min(draft.jd, days);
	function patch(partial) {
		setDraft((d) => ({
			...d,
			...partial
		}));
	}
	function save() {
		if (!addDraft({
			...draft,
			jd: safeDay
		})) {
			toast.error("مبلغ و طرف حساب لازم است");
			return;
		}
		toast.success("چک ثبت شد");
		onClose();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		title: "ثبت سریع",
		onClose,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "چهار فیلد ضروری، بعد در صورت نیاز جزئیات."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "mb-2 text-sm font-medium",
					children: "نوع"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-2",
					children: ["payable", "receivable"].map((kind) => {
						const on = draft.kind === kind;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => patch({ kind }),
							className: `h-11 rounded-2xl border text-sm font-semibold ${on ? kind === "payable" ? "border-pay bg-pay-soft text-pay" : "border-rec bg-rec-soft text-rec" : "border-line bg-surface"}`,
							children: KIND_LABEL[kind]
						}, kind);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-4 block text-sm font-medium",
				children: ["مبلغ (تومان)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					inputMode: "numeric",
					value: draft.amount,
					onChange: (e) => patch({ amount: e.target.value }),
					placeholder: "مثلاً ۲۵۰۰۰۰۰۰",
					className: "mt-2 h-12 w-full rounded-2xl border border-line bg-canvas px-3 text-base outline-none focus:border-ink"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "mb-2 text-sm font-medium",
					children: "تاریخ سررسید"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-3 gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
							label: "سال",
							value: draft.jy,
							onChange: (jy) => patch({ jy }),
							options: yearOptions(baseYear)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs text-muted",
							children: ["ماه", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: draft.jm,
								onChange: (e) => patch({ jm: Number(e.target.value) }),
								className: "mt-1 h-11 w-full rounded-xl border border-line bg-canvas px-2 text-sm text-ink",
								children: MONTHS.map((name, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: i + 1,
									children: name
								}, name))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
							label: "روز",
							value: safeDay,
							onChange: (jd) => patch({ jd }),
							options: Array.from({ length: days }, (_, i) => ({
								value: i + 1,
								label: faDigits(i + 1)
							}))
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-4 block text-sm font-medium",
				children: ["طرف حساب", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: draft.party,
					onChange: (e) => patch({ party: e.target.value }),
					placeholder: "نام شخص یا شرکت",
					className: "mt-2 h-12 w-full rounded-2xl border border-line bg-canvas px-3 text-base outline-none focus:border-ink"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setMore((v) => !v),
				className: "mt-4 text-sm font-semibold text-ink",
				"aria-expanded": more,
				children: more ? "بستن جزئیات بیشتر" : "جزئیات بیشتر"
			}),
			more ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm font-medium",
						children: ["شماره صیادی", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							inputMode: "numeric",
							value: draft.sayadi,
							onChange: (e) => patch({ sayadi: e.target.value }),
							className: "mt-2 h-12 w-full rounded-2xl border border-line bg-canvas px-3 text-base outline-none focus:border-ink"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm font-medium",
						children: [
							"بانک",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								list: "banks",
								value: draft.bank,
								onChange: (e) => patch({ bank: e.target.value }),
								className: "mt-2 h-12 w-full rounded-2xl border border-line bg-canvas px-3 text-base outline-none focus:border-ink"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
								id: "banks",
								children: BANKS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: b }, b))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm font-medium",
						children: ["یادداشت", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: draft.note,
							onChange: (e) => patch({ note: e.target.value }),
							rows: 3,
							className: "mt-2 w-full rounded-2xl border border-line bg-canvas px-3 py-2 text-base outline-none focus:border-ink"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-sm font-medium",
						children: "پروفایل یادآوری"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: [
							"STRICT",
							"STANDARD",
							"LIGHT"
						].map((profile) => {
							const on = draft.profile === profile;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => patch({ profile }),
								className: `block w-full rounded-2xl border px-3 py-3 text-start ${on ? "border-ink bg-canvas" : "border-line"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm font-semibold",
									children: PROFILE_LABEL[profile]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-xs text-muted",
									children: PROFILE_HINT[profile]
								})]
							}, profile);
						})
					})] })
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: save,
				className: "mt-5 h-12 w-full rounded-2xl bg-ink text-sm font-bold text-on-ink",
				children: "ثبت چک"
			})
		]
	});
}
function yearOptions(current) {
	const years = [];
	for (let y = current - 1; y <= current + 3; y += 1) years.push({
		value: y,
		label: faDigits(y)
	});
	return years;
}
function Select({ label, value, onChange, options }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "text-xs text-muted",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
			value,
			onChange: (e) => onChange(Number(e.target.value)),
			className: "tnum mt-1 h-11 w-full rounded-xl border border-line bg-canvas px-2 text-sm text-ink",
			children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: o.value,
				children: o.label
			}, o.value))
		})]
	});
}
function CheckDetail({ id, onClose }) {
	const check = useYadavar((s) => s.checks.find((c) => c.id === id));
	const settings = useYadavar((s) => s.settings);
	const setStatus = useYadavar((s) => s.setStatus);
	const snoozeNext = useYadavar((s) => s.snoozeNext);
	const remove = useYadavar((s) => s.remove);
	const today = todayIso();
	if (!check) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Subpage, {
		title: "چک",
		onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "این چک دیگر وجود ندارد."
		})
	});
	const fires = plannedFires(check, settings);
	const skip = skippedSevenDay(check, settings);
	const next = nextFire(check, settings, today);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Subpage, {
		title: "جزئیات چک",
		onClose,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KindMark, { kind: check.kind }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusMark, { status: check.status })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-3 text-xl font-extrabold",
				children: check.party
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-3xl font-extrabold leading-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Money, { amount: check.amount })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-5 space-y-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						k: "سررسید",
						v: formatJalali(check.due, true)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						k: "بانک",
						v: check.bank || "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						k: "شماره صیادی",
						v: check.sayadi ? faDigits(check.sayadi) : "—",
						mono: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						k: "پروفایل",
						v: `${PROFILE_LABEL[check.profile]} · ${PROFILE_HINT[check.profile]}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						k: "یادآوری بعدی",
						v: next ? formatJalaliShort(next.date) : check.status === "pending" ? "موردی نمانده" : "—"
					})
				]
			}),
			check.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 rounded-2xl bg-canvas px-3 py-3 text-sm leading-6",
				children: check.note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
				className: "mb-2 mt-6 text-sm font-bold",
				children: "برنامهٔ هشدار"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: reminderOffsets(check, settings.threshold).map((offset) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between rounded-xl border border-line px-3 py-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: offset === 0 ? "روز سررسید" : `${faDigits(offset)} روز قبل` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted",
						children: formatJalaliShort(addSafe(check.due, -offset))
					})]
				}, offset))
			}),
			skip ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-muted",
				children: skip
			}) : null,
			check.snoozeUntil ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-xs text-pay",
				children: [
					"تا ",
					formatJalaliShort(check.snoozeUntil),
					" به تعویق افتاده. اعلان‌های قبل از آن حذف شده‌اند."
				]
			}) : null,
			fires.some((f) => f.snooze) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: "یک یادآوری اضافه در روز تعویق ثبت شده است."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
				className: "mb-2 mt-6 text-sm font-bold",
				children: "تغییر وضعیت"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 gap-2",
				children: [
					"pending",
					"cleared",
					"bounced"
				].map((status) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setStatus(check.id, status);
						toast.success(STATUS_LABEL[status]);
					},
					className: `h-11 rounded-2xl border text-xs font-semibold ${check.status === status ? "border-ink bg-ink text-on-ink" : "border-line"}`,
					children: STATUS_LABEL[status]
				}, status))
			}),
			check.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => {
					snoozeNext(check.id);
					toast.success("یادآوری بعدی تنظیم شد");
				},
				className: "mt-2 h-11 w-full rounded-2xl border border-line text-sm font-semibold",
				children: "یادآوری بعدی"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => {
					remove(check.id);
					toast.success("چک حذف شد");
					onClose();
				},
				className: "mt-6 h-11 w-full rounded-2xl text-sm font-semibold text-alert",
				children: "حذف چک"
			})
		]
	});
}
function addSafe(iso, days) {
	const [y, m, d] = iso.split("-").map(Number);
	const dt = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
	dt.setDate(dt.getDate() + days);
	return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}
function Row({ k, v, mono = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-start justify-between gap-4 border-b border-line pb-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-muted",
			children: k
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: `text-end font-medium ${mono ? "tnum" : ""}`,
			children: v
		})]
	});
}
function AlertsSheet({ onClose, onOpen }) {
	const checks = useYadavar((s) => s.checks);
	const settings = useYadavar((s) => s.settings);
	const setStatus = useYadavar((s) => s.setStatus);
	const snoozeTomorrow = useYadavar((s) => s.snoozeTomorrow);
	const today = todayIso();
	const clock = remindClock(settings);
	const items = checks.flatMap((check) => plannedFires(check, settings).filter((f) => f.date === today).map((fire) => ({
		check,
		fire
	})));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		title: "اعلان‌های امروز",
		onClose,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm text-muted",
			children: [
				"ساعت یادآوری ",
				faDigits(settings.remindAt),
				clock.deferred ? ` · ساعت سکوت است و تا ${faDigits(clock.at)} عقب می‌افتد.` : " · خارج از ساعت سکوت."
			]
		}), items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 rounded-2xl bg-canvas px-3 py-6 text-center text-sm text-muted",
			children: "برای امروز اعلانی در برنامه نیست."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 space-y-3",
			children: items.map(({ check, fire }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-2xl border border-line p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onOpen(check.id),
					className: "block w-full text-start",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-bold",
							children: check.party
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-1 block text-xs text-muted",
							children: [
								fire.offset === 0 ? "روز سررسید" : fire.offset == null ? "یادآوری موکول‌شده" : `${faDigits(fire.offset)} روز مانده`,
								" · ",
								KIND_LABEL[check.kind]
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Money, {
							amount: check.amount,
							className: "mt-2 block font-bold"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid grid-cols-3 gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
							label: "پاس شد",
							onClick: () => {
								setStatus(check.id, "cleared");
								toast.success("پاس شد");
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
							label: "برگشتی",
							onClick: () => {
								setStatus(check.id, "bounced");
								toast.success("برگشتی ثبت شد");
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
							label: "یادآوری فردا",
							onClick: () => {
								snoozeTomorrow(check.id);
								toast.success("به فردا موکول شد");
							}
						})
					]
				})]
			}, `${check.id}-${fire.offset ?? "s"}`))
		})]
	});
}
function Action({ label, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		className: "h-11 rounded-xl border border-line px-1 text-xs font-semibold",
		children: label
	});
}
function SettingsSheet({ onClose }) {
	const settings = useYadavar((s) => s.settings);
	const updateSettings = useYadavar((s) => s.updateSettings);
	const exportJson = useYadavar((s) => s.exportJson);
	const exportCsv = useYadavar((s) => s.exportCsv);
	const importJson = useYadavar((s) => s.importJson);
	const resetSample = useYadavar((s) => s.resetSample);
	const fileRef = (0, import_react.useRef)(null);
	const [threshold, setThreshold] = (0, import_react.useState)(String(settings.threshold));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		title: "یادآوری و بکاپ",
		onClose,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6 text-muted",
				children: "پرداختی طبق پروفایل، از ۷ روز قبل هشدار می‌گیرد. دریافتی حداکثر از ۳ روز قبل. اگر مبلغ از آستانه کمتر باشد، هشدار ۷ روز خودکار خاموش می‌شود."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-2 text-sm",
				children: [
					"STRICT",
					"STANDARD",
					"LIGHT"
				].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-xl border border-line px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: PROFILE_LABEL[p]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 block text-xs text-muted",
						children: PROFILE_HINT[p]
					})]
				}, p))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-4 block text-sm font-medium",
				children: ["آستانهٔ مبلغ برای هشدار ۷ روز (تومان)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					inputMode: "numeric",
					value: threshold,
					onChange: (e) => setThreshold(e.target.value),
					onBlur: () => {
						const n = Number(latinDigits(threshold).replace(/[^\d]/g, "") || "0");
						updateSettings({ threshold: n });
						setThreshold(String(n));
					},
					className: "tnum mt-2 h-12 w-full rounded-2xl border border-line bg-canvas px-3 text-base outline-none focus:border-ink"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid grid-cols-3 gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TimeField, {
						label: "ساعت یادآوری",
						value: settings.remindAt,
						onChange: (remindAt) => updateSettings({ remindAt })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TimeField, {
						label: "شروع سکوت",
						value: settings.quietStart,
						onChange: (quietStart) => updateSettings({ quietStart })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TimeField, {
						label: "پایان سکوت",
						value: settings.quietEnd,
						onChange: (quietEnd) => updateSettings({ quietEnd })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-11 rounded-2xl bg-ink text-sm font-semibold text-on-ink",
					onClick: () => {
						downloadText(`yadavar-${todayIso()}.json`, exportJson(), "application/json");
						toast.success("فایل JSON آماده شد");
					},
					children: "خروجی JSON"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-11 rounded-2xl border border-line text-sm font-semibold",
					onClick: () => {
						downloadText(`yadavar-${todayIso()}.csv`, exportCsv(), "text/csv;charset=utf-8");
						toast.success("فایل CSV آماده شد");
					},
					children: "خروجی CSV"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => fileRef.current?.click(),
				className: "mt-2 h-11 w-full rounded-2xl border border-line text-sm font-semibold",
				children: "ورود بکاپ JSON"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: fileRef,
				type: "file",
				accept: "application/json,.json",
				className: "hidden",
				onChange: async (e) => {
					const file = e.target.files?.[0];
					e.target.value = "";
					if (!file) return;
					const text = await file.text();
					const result = importJson(text);
					if (result.ok) toast.success(`${faDigits(result.count)} چک وارد شد`);
					else toast.error(result.error);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => {
					resetSample();
					setThreshold(String(2e7));
					toast.success("داده‌های نمونه برگشت");
				},
				className: "mt-2 h-11 w-full text-sm font-medium text-muted",
				children: "بازگشت به داده‌های نمونه"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/yadavar-check-android.zip",
				download: true,
				className: "mt-4 flex h-12 items-center justify-center rounded-2xl border border-line text-sm font-semibold",
				children: "دانلود پروژهٔ اندروید (Kotlin)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs leading-5 text-muted",
				children: "فایل زیپ همان MVP با Room، WorkManager، AlarmManager و ویجت Glance است تا در Android Studio باز شود. این صفحه نسخهٔ قابل‌استفادهٔ همان محصول است."
			})
		]
	});
}
function TimeField({ label, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "text-xs text-muted",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "time",
			dir: "ltr",
			value,
			onChange: (e) => onChange(e.target.value),
			className: "mt-1 h-11 w-full rounded-xl border border-line bg-canvas px-2 text-center text-sm text-ink"
		})]
	});
}
function countTodayAlerts(checks, settings) {
	const today = todayIso();
	return checks.reduce((n, check) => n + plannedFires(check, settings).filter((f) => f.date === today).length, 0);
}
function TodayView({ onOpen }) {
	const checks = useYadavar((s) => s.checks);
	const setStatus = useYadavar((s) => s.setStatus);
	const snoozeNext = useYadavar((s) => s.snoozeNext);
	const today = todayIso();
	const pending = checks.filter((c) => c.status === "pending").slice().sort((a, b) => a.due.localeCompare(b.due));
	const pay = sum(pending.filter((c) => c.kind === "payable" && inNextDays(c.due, today, 7)));
	const rec = sum(pending.filter((c) => c.kind === "receivable" && inNextDays(c.due, today, 7)));
	const payCount = pending.filter((c) => c.kind === "payable" && inNextDays(c.due, today, 7)).length;
	const recCount = pending.filter((c) => c.kind === "receivable" && inNextDays(c.due, today, 7)).length;
	const nearest = pending[0] ?? null;
	const soon = pending.slice(0, 3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 pb-4 pt-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: formatJalali(today, true)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-1 text-2xl font-extrabold tracking-tight",
				children: "امروز"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Summary, {
					label: "پرداختی ۷ روز",
					amount: pay,
					count: payCount,
					tone: "pay"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Summary, {
					label: "دریافتی ۷ روز",
					amount: rec,
					count: recCount,
					tone: "rec"
				})]
			}),
			nearest ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Nearest, {
				check: nearest,
				today,
				onOpen: () => onOpen(nearest.id),
				onClear: () => {
					setStatus(nearest.id, "cleared");
					toast.success("چک پاس شد");
				},
				onSnooze: () => {
					snoozeNext(nearest.id);
					toast.success("یادآوری به نوبت بعد رفت");
				}
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 rounded-2xl border border-line bg-surface px-4 py-8 text-center text-sm text-muted",
				children: "چک درجریانی ندارید. با دکمهٔ + یکی ثبت کنید."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-2 mt-6 text-sm font-bold",
				children: "چک‌های پیش‌رو"
			}),
			pending.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "موردی در تایم‌لاین نیست."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "overflow-hidden rounded-2xl border border-line bg-surface",
				children: pending.map((check, index) => {
					const label = dueLabel(check.due, today);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: index > 0 ? "border-t border-line" : "",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onOpen(check.id),
							className: "flex w-full items-center gap-3 px-3 py-3 text-start",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-10 w-1 rounded-full ${check.kind === "payable" ? "bg-pay" : "bg-rec"}` }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block truncate font-semibold",
										children: check.party
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `mt-0.5 block text-xs ${label.urgent ? "text-alert" : "text-muted"}`,
										children: label.text
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-end",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Money, {
										amount: check.amount,
										unit: false,
										className: "block text-sm font-bold"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-muted",
										children: KIND_LABEL[check.kind]
									})]
								})
							]
						})
					}, check.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-4 rounded-2xl border border-dashed border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium text-muted",
						children: "ویجت صفحهٔ اصلی"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm font-bold",
						children: "جمع ۷ روز آینده و ۳ چک نزدیک"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-pay-soft px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-pay",
								children: "پرداختی"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Money, {
								amount: pay,
								unit: false,
								className: "text-sm font-bold text-pay"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-rec-soft px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-rec",
								children: "دریافتی"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Money, {
								amount: rec,
								unit: false,
								className: "text-sm font-bold text-rec"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-3 space-y-2",
						children: [soon.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-sm text-muted",
							children: "چکی نزدیک نیست."
						}) : null, soon.map((check) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: check.party
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tnum shrink-0 font-semibold",
								children: dueLabel(check.due, today).text
							})]
						}, check.id))]
					})
				]
			})
		]
	});
}
function sum(list) {
	return list.reduce((acc, c) => acc + c.amount, 0);
}
function Summary({ label, amount, count, tone }) {
	const pay = tone === "pay";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-2xl border border-line bg-surface p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `mb-3 block h-1 w-8 rounded-full ${pay ? "bg-pay" : "bg-rec"}` }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-lg font-extrabold leading-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Money, {
					amount,
					unit: false
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: `mt-2 text-xs font-medium ${pay ? "text-pay" : "text-rec"}`,
				children: [new Intl.NumberFormat("fa-IR").format(count), " فقره"]
			})
		]
	});
}
function Nearest({ check, today, onOpen, onClear, onSnooze }) {
	const label = dueLabel(check.due, today);
	const pay = check.kind === "payable";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: `mt-3 rounded-3xl border bg-surface p-4 ${label.urgent ? "border-alert" : "border-line"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium text-muted",
					children: "نزدیک‌ترین سررسید"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `rounded-full px-2.5 py-1 text-xs font-semibold ${label.urgent ? "bg-alert-soft text-alert" : pay ? "bg-pay-soft text-pay" : "bg-rec-soft text-rec"}`,
					children: label.text
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onOpen,
				className: "mt-3 block w-full text-start",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-lg font-bold",
							children: check.party
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KindMark, { kind: check.kind })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-2 block text-3xl font-extrabold leading-none tracking-tight",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Money, { amount: check.amount })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-2 block truncate text-xs text-muted",
						children: [check.bank || "بدون بانک", check.sayadi ? ` · ${faDigits(check.sayadi)}` : ""]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClear,
					className: "h-11 rounded-2xl border border-line text-sm font-semibold",
					children: "پاس شد"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onSnooze,
					className: "h-11 rounded-2xl bg-ink text-sm font-semibold text-on-ink",
					children: "یادآوری بعدی"
				})]
			})
		]
	});
}
function YadavarApp() {
	const ready = useYadavar((s) => s.ready);
	const hydrate = useYadavar((s) => s.hydrate);
	const checks = useYadavar((s) => s.checks);
	const settings = useYadavar((s) => s.settings);
	const [tab, setTab] = (0, import_react.useState)("today");
	const [addOpen, setAddOpen] = (0, import_react.useState)(false);
	const [settingsOpen, setSettingsOpen] = (0, import_react.useState)(false);
	const [alertsOpen, setAlertsOpen] = (0, import_react.useState)(false);
	const [detailId, setDetailId] = (0, import_react.useState)(null);
	const [booted, setBooted] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		hydrate();
		setBooted(true);
	}, [hydrate]);
	const alerts = ready ? countTodayAlerts(checks, settings) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-canvas text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto w-full max-w-5xl lg:grid lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "relative mx-auto flex h-dvh w-full min-w-0 max-w-md flex-col overflow-hidden bg-canvas lg:max-w-none lg:border-e lg:border-line",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
							className: "flex items-center justify-between px-4 pt-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium text-muted",
								children: "دفتر چک"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-lg font-extrabold",
								children: "یادآور چک"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
										label: "اعلان‌ها",
										onClick: () => setAlertsOpen(true),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "size-5" })
									}), alerts > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tnum absolute -top-1 -start-1 grid min-w-5 place-items-center rounded-full bg-alert px-1 text-xs font-bold text-on-ink",
										children: formatGrouped(alerts)
									}) : null]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
									label: "تنظیمات",
									onClick: () => setSettingsOpen(true),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-5" })
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1 overflow-y-auto pb-28",
							children: [
								!ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {}) : null,
								ready && tab === "today" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TodayView, { onOpen: setDetailId }) : null,
								ready && tab === "calendar" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarView, { onOpen: setDetailId }) : null,
								ready && tab === "checks" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChecksView, { onOpen: setDetailId }) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sticky bottom-0 z-10 border-t border-line bg-surface",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setAddOpen(true),
								className: "absolute bottom-full start-4 mb-3 grid size-14 place-items-center rounded-full bg-ink text-on-ink",
								"aria-label": "ثبت چک",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-6" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
								className: "grid grid-cols-3 pb-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabButton, {
										id: "today",
										current: tab,
										onSelect: setTab,
										label: "امروز",
										icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, { className: "size-5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabButton, {
										id: "calendar",
										current: tab,
										onSelect: setTab,
										label: "تقویم",
										icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "size-5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabButton, {
										id: "checks",
										current: tab,
										onSelect: setTab,
										label: "چک‌ها",
										icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, { className: "size-5" })
									})
								]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
					className: "hidden h-dvh overflow-y-auto px-8 py-8 lg:block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeskSide, {})
				})]
			}),
			addOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuickAdd, { onClose: () => setAddOpen(false) }) : null,
			settingsOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsSheet, { onClose: () => setSettingsOpen(false) }) : null,
			alertsOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertsSheet, {
				onClose: () => setAlertsOpen(false),
				onOpen: (id) => {
					setAlertsOpen(false);
					setDetailId(id);
				}
			}) : null,
			detailId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckDetail, {
				id: detailId,
				onClose: () => setDetailId(null)
			}) : null,
			booted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
				position: "top-center",
				dir: "rtl"
			}) : null
		]
	});
}
function TabButton({ id, current, onSelect, label, icon }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => onSelect(id),
		className: `flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${id === current ? "text-ink" : "text-muted"}`,
		children: [icon, label]
	});
}
function Skeleton() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 px-4 py-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-32 rounded-full bg-line" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 w-24 rounded-full bg-line" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-28 rounded-2xl bg-line" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-28 rounded-2xl bg-line" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-48 rounded-3xl bg-line" })
		]
	});
}
function DeskSide() {
	const checks = useYadavar((s) => s.checks);
	const settings = useYadavar((s) => s.settings);
	if (!useYadavar((s) => s.ready)) return null;
	const today = todayIso();
	const pending = checks.filter((c) => c.status === "pending");
	const pay = pending.filter((c) => c.kind === "payable" && inNextDays(c.due, today, 7)).reduce((n, c) => n + c.amount, 0);
	const rec = pending.filter((c) => c.kind === "receivable" && inNextDays(c.due, today, 7)).reduce((n, c) => n + c.amount, 0);
	const upcoming = pending.flatMap((check) => plannedFires(check, settings).filter((f) => f.date >= today).map((fire) => ({
		check,
		fire
	}))).sort((a, b) => a.fire.date.localeCompare(b.fire.date)).slice(0, 5);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sticky top-8 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium text-muted",
				children: "نمای ویجت"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-1 text-2xl font-extrabold",
				children: "هفت روز آینده"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-2xl border border-line bg-surface p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-pay",
						children: "پرداختی"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "tnum mt-2 text-xl font-extrabold",
						children: formatGrouped(pay)
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-2xl border border-line bg-surface p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-rec",
						children: "دریافتی"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "tnum mt-2 text-xl font-extrabold",
						children: formatGrouped(rec)
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-sm font-bold",
					children: "نزدیک‌ترین اعلان‌ها"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-3 space-y-3",
					children: [upcoming.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-sm text-muted",
						children: "برنامه‌ای نیست."
					}) : null, upcoming.map(({ check, fire }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-start justify-between gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-semibold",
							children: check.party
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: fire.offset === 0 ? "روز سررسید" : fire.offset == null ? "موکول‌شده" : `${formatGrouped(fire.offset)} روز قبل`
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tnum shrink-0 text-muted",
							children: fire.date === today ? "امروز" : formatJalaliShort(fire.date)
						})]
					}, `${check.id}-${fire.date}`))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6 text-muted",
				children: "پروفایل حساس برای چک سنگین، استاندارد برای کار روزمره، و سبک برای مبالغ خرد. ساعت سکوت اعلان را به صبح می‌اندازد. خروجی JSON برای بکاپ و CSV برای اکسل همین‌جاست، کنار زنگوله."
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YadavarApp, {});
}
export { Home as component };
