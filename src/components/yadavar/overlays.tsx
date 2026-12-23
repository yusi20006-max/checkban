import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  MONTHS,
  faDigits,
  formatJalali,
  formatJalaliShort,
  fromIso,
  latinDigits,
  monthLength,
  todayIso,
} from "@/lib/yadavar/dates";
import {
  BANKS,
  KIND_LABEL,
  PROFILE_HINT,
  PROFILE_LABEL,
  STATUS_LABEL,
  emptyDraft,
  nextFire,
  plannedFires,
  reminderOffsets,
  skippedSevenDay,
  type Check,
  type Draft,
  type Kind,
  type Profile,
  type Status,
  remindClock,
} from "@/lib/yadavar/model";
import { downloadText, useYadavar } from "@/lib/yadavar/store";
import { KindMark, Money, Sheet, StatusMark, Subpage } from "./bits";

export function QuickAdd({ onClose }: { onClose: () => void }) {
  const addDraft = useYadavar((s) => s.addDraft);
  const [draft, setDraft] = useState<Draft>(() => emptyDraft());
  const [more, setMore] = useState(false);
  const baseYear = fromIso(todayIso()).jy;
  const days = monthLength(draft.jy, draft.jm);
  const safeDay = Math.min(draft.jd, days);

  function patch(partial: Partial<Draft>) {
    setDraft((d) => ({ ...d, ...partial }));
  }

  function save() {
    const id = addDraft({ ...draft, jd: safeDay });
    if (!id) {
      toast.error("مبلغ و طرف حساب لازم است");
      return;
    }
    toast.success("چک ثبت شد");
    onClose();
  }

  return (
    <Sheet title="ثبت سریع" onClose={onClose}>
      <p className="text-xs text-muted">چهار فیلد ضروری، بعد در صورت نیاز جزئیات.</p>
      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-medium">نوع</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["payable", "receivable"] as Kind[]).map((kind) => {
            const on = draft.kind === kind;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => patch({ kind })}
                className={`h-11 rounded-2xl border text-sm font-semibold ${
                  on
                    ? kind === "payable"
                      ? "border-pay bg-pay-soft text-pay"
                      : "border-rec bg-rec-soft text-rec"
                    : "border-line bg-surface"
                }`}
              >
                {KIND_LABEL[kind]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="mt-4 block text-sm font-medium">
        مبلغ (تومان)
        <input
          inputMode="numeric"
          value={draft.amount}
          onChange={(e) => patch({ amount: e.target.value })}
          placeholder="مثلاً ۲۵۰۰۰۰۰۰"
          className="mt-2 h-12 w-full rounded-2xl border border-line bg-canvas px-3 text-base outline-none focus:border-ink"
        />
      </label>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-medium">تاریخ سررسید</legend>
        <div className="grid grid-cols-3 gap-2">
          <Select label="سال" value={draft.jy} onChange={(jy) => patch({ jy })} options={yearOptions(baseYear)} />
          <label className="text-xs text-muted">
            ماه
            <select
              value={draft.jm}
              onChange={(e) => patch({ jm: Number(e.target.value) })}
              className="mt-1 h-11 w-full rounded-xl border border-line bg-canvas px-2 text-sm text-ink"
            >
              {MONTHS.map((name, i) => (
                <option key={name} value={i + 1}>{name}</option>
              ))}
            </select>
          </label>
          <Select
            label="روز"
            value={safeDay}
            onChange={(jd) => patch({ jd })}
            options={Array.from({ length: days }, (_, i) => ({ value: i + 1, label: faDigits(i + 1) }))}
          />
        </div>
      </fieldset>

      <label className="mt-4 block text-sm font-medium">
        طرف حساب
        <input
          value={draft.party}
          onChange={(e) => patch({ party: e.target.value })}
          placeholder="نام شخص یا شرکت"
          className="mt-2 h-12 w-full rounded-2xl border border-line bg-canvas px-3 text-base outline-none focus:border-ink"
        />
      </label>

      <button type="button" onClick={() => setMore((v) => !v)} className="mt-4 text-sm font-semibold text-ink" aria-expanded={more}>
        {more ? "بستن جزئیات بیشتر" : "جزئیات بیشتر"}
      </button>
      {more ? (
        <div className="mt-3 space-y-3">
          <label className="block text-sm font-medium">
            شماره صیادی
            <input
              inputMode="numeric"
              value={draft.sayadi}
              onChange={(e) => patch({ sayadi: e.target.value })}
              className="mt-2 h-12 w-full rounded-2xl border border-line bg-canvas px-3 text-base outline-none focus:border-ink"
            />
          </label>
          <label className="block text-sm font-medium">
            بانک
            <input
              list="banks"
              value={draft.bank}
              onChange={(e) => patch({ bank: e.target.value })}
              className="mt-2 h-12 w-full rounded-2xl border border-line bg-canvas px-3 text-base outline-none focus:border-ink"
            />
            <datalist id="banks">
              {BANKS.map((b) => <option key={b} value={b} />)}
            </datalist>
          </label>
          <label className="block text-sm font-medium">
            یادداشت
            <textarea
              value={draft.note}
              onChange={(e) => patch({ note: e.target.value })}
              rows={3}
              className="mt-2 w-full rounded-2xl border border-line bg-canvas px-3 py-2 text-base outline-none focus:border-ink"
            />
          </label>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">پروفایل یادآوری</legend>
            <div className="space-y-2">
              {(["STRICT", "STANDARD", "LIGHT"] as Profile[]).map((profile) => {
                const on = draft.profile === profile;
                return (
                  <button
                    key={profile}
                    type="button"
                    onClick={() => patch({ profile })}
                    className={`block w-full rounded-2xl border px-3 py-3 text-start ${on ? "border-ink bg-canvas" : "border-line"}`}
                  >
                    <span className="block text-sm font-semibold">{PROFILE_LABEL[profile]}</span>
                    <span className="mt-1 block text-xs text-muted">{PROFILE_HINT[profile]}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      ) : null}

      <button type="button" onClick={save} className="mt-5 h-12 w-full rounded-2xl bg-ink text-sm font-bold text-on-ink">
        ثبت چک
      </button>
    </Sheet>
  );
}

function yearOptions(current: number) {
  const years = [];
  for (let y = current - 1; y <= current + 3; y += 1) years.push({ value: y, label: faDigits(y) });
  return years;
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  options: { value: number; label: string }[];
}) {
  return (
    <label className="text-xs text-muted">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="tnum mt-1 h-11 w-full rounded-xl border border-line bg-canvas px-2 text-sm text-ink"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

export function CheckDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const check = useYadavar((s) => s.checks.find((c) => c.id === id));
  const settings = useYadavar((s) => s.settings);
  const setStatus = useYadavar((s) => s.setStatus);
  const snoozeNext = useYadavar((s) => s.snoozeNext);
  const remove = useYadavar((s) => s.remove);
  const today = todayIso();
  if (!check) {
    return (
      <Subpage title="چک" onClose={onClose}>
        <p className="text-sm text-muted">این چک دیگر وجود ندارد.</p>
      </Subpage>
    );
  }
  const fires = plannedFires(check, settings);
  const skip = skippedSevenDay(check, settings);
  const next = nextFire(check, settings, today);

  return (
    <Subpage title="جزئیات چک" onClose={onClose}>
      <div className="flex items-center gap-2">
        <KindMark kind={check.kind} />
        <StatusMark status={check.status} />
      </div>
      <h3 className="mt-3 text-xl font-extrabold">{check.party}</h3>
      <p className="mt-2 text-3xl font-extrabold leading-none">
        <Money amount={check.amount} />
      </p>
      <dl className="mt-5 space-y-3 text-sm">
        <Row k="سررسید" v={formatJalali(check.due, true)} />
        <Row k="بانک" v={check.bank || "—"} />
        <Row k="شماره صیادی" v={check.sayadi ? faDigits(check.sayadi) : "—"} mono />
        <Row k="پروفایل" v={`${PROFILE_LABEL[check.profile]} · ${PROFILE_HINT[check.profile]}`} />
        <Row k="یادآوری بعدی" v={next ? formatJalaliShort(next.date) : check.status === "pending" ? "موردی نمانده" : "—"} />
      </dl>
      {check.note ? <p className="mt-4 rounded-2xl bg-canvas px-3 py-3 text-sm leading-6">{check.note}</p> : null}

      <h4 className="mb-2 mt-6 text-sm font-bold">برنامهٔ هشدار</h4>
      <ul className="space-y-2">
        {reminderOffsets(check, settings.threshold).map((offset) => (
          <li key={offset} className="flex items-center justify-between rounded-xl border border-line px-3 py-2 text-sm">
            <span>{offset === 0 ? "روز سررسید" : `${faDigits(offset)} روز قبل`}</span>
            <span className="text-muted">{formatJalaliShort(addSafe(check.due, -offset))}</span>
          </li>
        ))}
      </ul>
      {skip ? <p className="mt-2 text-xs text-muted">{skip}</p> : null}
      {check.snoozeUntil ? (
        <p className="mt-2 text-xs text-pay">تا {formatJalaliShort(check.snoozeUntil)} به تعویق افتاده. اعلان‌های قبل از آن حذف شده‌اند.</p>
      ) : null}
      {fires.some((f) => f.snooze) ? <p className="mt-1 text-xs text-muted">یک یادآوری اضافه در روز تعویق ثبت شده است.</p> : null}

      <h4 className="mb-2 mt-6 text-sm font-bold">تغییر وضعیت</h4>
      <div className="grid grid-cols-3 gap-2">
        {(["pending", "cleared", "bounced"] as Status[]).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => {
              setStatus(check.id, status);
              toast.success(STATUS_LABEL[status]);
            }}
            className={`h-11 rounded-2xl border text-xs font-semibold ${
              check.status === status ? "border-ink bg-ink text-on-ink" : "border-line"
            }`}
          >
            {STATUS_LABEL[status]}
          </button>
        ))}
      </div>
      {check.status === "pending" ? (
        <button
          type="button"
          onClick={() => {
            snoozeNext(check.id);
            toast.success("یادآوری بعدی تنظیم شد");
          }}
          className="mt-2 h-11 w-full rounded-2xl border border-line text-sm font-semibold"
        >
          یادآوری بعدی
        </button>
      ) : null}
      <button
        type="button"
        onClick={() => {
          remove(check.id);
          toast.success("چک حذف شد");
          onClose();
        }}
        className="mt-6 h-11 w-full rounded-2xl text-sm font-semibold text-alert"
      >
        حذف چک
      </button>
    </Subpage>
  );
}

function addSafe(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  dt.setDate(dt.getDate() + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function Row({ k, v, mono = false }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line pb-2">
      <dt className="text-muted">{k}</dt>
      <dd className={`text-end font-medium ${mono ? "tnum" : ""}`}>{v}</dd>
    </div>
  );
}

export function AlertsSheet({ onClose, onOpen }: { onClose: () => void; onOpen: (id: string) => void }) {
  const checks = useYadavar((s) => s.checks);
  const settings = useYadavar((s) => s.settings);
  const setStatus = useYadavar((s) => s.setStatus);
  const snoozeTomorrow = useYadavar((s) => s.snoozeTomorrow);
  const today = todayIso();
  const clock = remindClock(settings);
  const items = checks.flatMap((check) =>
    plannedFires(check, settings)
      .filter((f) => f.date === today)
      .map((fire) => ({ check, fire })),
  );

  return (
    <Sheet title="اعلان‌های امروز" onClose={onClose}>
      <p className="text-sm text-muted">
        ساعت یادآوری {faDigits(settings.remindAt)}
        {clock.deferred ? ` · ساعت سکوت است و تا ${faDigits(clock.at)} عقب می‌افتد.` : " · خارج از ساعت سکوت."}
      </p>
      {items.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-canvas px-3 py-6 text-center text-sm text-muted">برای امروز اعلانی در برنامه نیست.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map(({ check, fire }) => (
            <li key={`${check.id}-${fire.offset ?? "s"}`} className="rounded-2xl border border-line p-3">
              <button type="button" onClick={() => onOpen(check.id)} className="block w-full text-start">
                <span className="text-sm font-bold">{check.party}</span>
                <span className="mt-1 block text-xs text-muted">
                  {fire.offset === 0 ? "روز سررسید" : fire.offset == null ? "یادآوری موکول‌شده" : `${faDigits(fire.offset)} روز مانده`}
                  {" · "}
                  {KIND_LABEL[check.kind]}
                </span>
                <Money amount={check.amount} className="mt-2 block font-bold" />
              </button>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <Action
                  label="پاس شد"
                  onClick={() => {
                    setStatus(check.id, "cleared");
                    toast.success("پاس شد");
                  }}
                />
                <Action
                  label="برگشتی"
                  onClick={() => {
                    setStatus(check.id, "bounced");
                    toast.success("برگشتی ثبت شد");
                  }}
                />
                <Action
                  label="یادآوری فردا"
                  onClick={() => {
                    snoozeTomorrow(check.id);
                    toast.success("به فردا موکول شد");
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}

function Action({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="h-11 rounded-xl border border-line px-1 text-xs font-semibold">
      {label}
    </button>
  );
}

export function SettingsSheet({ onClose }: { onClose: () => void }) {
  const settings = useYadavar((s) => s.settings);
  const updateSettings = useYadavar((s) => s.updateSettings);
  const exportJson = useYadavar((s) => s.exportJson);
  const exportCsv = useYadavar((s) => s.exportCsv);
  const importJson = useYadavar((s) => s.importJson);
  const resetSample = useYadavar((s) => s.resetSample);
  const fileRef = useRef<HTMLInputElement>(null);
  const [threshold, setThreshold] = useState(String(settings.threshold));

  return (
    <Sheet title="یادآوری و بکاپ" onClose={onClose}>
      <p className="text-sm leading-6 text-muted">
        پرداختی طبق پروفایل، از ۷ روز قبل هشدار می‌گیرد. دریافتی حداکثر از ۳ روز قبل. اگر مبلغ از آستانه کمتر باشد، هشدار ۷ روز خودکار خاموش می‌شود.
      </p>
      <ul className="mt-3 space-y-2 text-sm">
        {(["STRICT", "STANDARD", "LIGHT"] as Profile[]).map((p) => (
          <li key={p} className="rounded-xl border border-line px-3 py-2">
            <span className="font-semibold">{PROFILE_LABEL[p]}</span>
            <span className="mt-1 block text-xs text-muted">{PROFILE_HINT[p]}</span>
          </li>
        ))}
      </ul>

      <label className="mt-4 block text-sm font-medium">
        آستانهٔ مبلغ برای هشدار ۷ روز (تومان)
        <input
          inputMode="numeric"
          value={threshold}
          onChange={(e) => setThreshold(e.target.value)}
          onBlur={() => {
            const n = Number(latinDigits(threshold).replace(/[^\d]/g, "") || "0");
            updateSettings({ threshold: n });
            setThreshold(String(n));
          }}
          className="tnum mt-2 h-12 w-full rounded-2xl border border-line bg-canvas px-3 text-base outline-none focus:border-ink"
        />
      </label>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <TimeField label="ساعت یادآوری" value={settings.remindAt} onChange={(remindAt) => updateSettings({ remindAt })} />
        <TimeField label="شروع سکوت" value={settings.quietStart} onChange={(quietStart) => updateSettings({ quietStart })} />
        <TimeField label="پایان سکوت" value={settings.quietEnd} onChange={(quietEnd) => updateSettings({ quietEnd })} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          type="button"
          className="h-11 rounded-2xl bg-ink text-sm font-semibold text-on-ink"
          onClick={() => {
            downloadText(`checkban-${todayIso()}.json`, exportJson(), "application/json");
            toast.success("فایل JSON آماده شد");
          }}
        >
          خروجی JSON
        </button>
        <button
          type="button"
          className="h-11 rounded-2xl border border-line text-sm font-semibold"
          onClick={() => {
            downloadText(`checkban-${todayIso()}.csv`, exportCsv(), "text/csv;charset=utf-8");
            toast.success("فایل CSV آماده شد");
          }}
        >
          خروجی CSV
        </button>
      </div>
      <button type="button" onClick={() => fileRef.current?.click()} className="mt-2 h-11 w-full rounded-2xl border border-line text-sm font-semibold">
        ورود بکاپ JSON
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          const text = await file.text();
          const result = importJson(text);
          if (result.ok) toast.success(`${faDigits(result.count)} چک وارد شد`);
          else toast.error(result.error);
        }}
      />
      <button
        type="button"
        onClick={() => {
          resetSample();
          setThreshold(String(20_000_000));
          toast.success("داده‌های نمونه برگشت");
        }}
        className="mt-2 h-11 w-full text-sm font-medium text-muted"
      >
        بازگشت به داده‌های نمونه
      </button>
      <a
        href="/yadavar-check-android.zip"
        download
        className="mt-4 flex h-12 items-center justify-center rounded-2xl border border-line text-sm font-semibold"
      >
        دانلود پروژهٔ اندروید (Kotlin)
      </a>
      <p className="mt-2 text-xs leading-5 text-muted">
        فایل زیپ همان MVP با Room، WorkManager، AlarmManager و ویجت Glance است تا در Android Studio باز شود. این صفحه نسخهٔ قابل‌استفادهٔ همان محصول است.
      </p>
    </Sheet>
  );
}

function TimeField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="text-xs text-muted">
      {label}
      <input
        type="time"
        dir="ltr"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 h-11 w-full rounded-xl border border-line bg-canvas px-2 text-center text-sm text-ink"
      />
    </label>
  );
}

export function countTodayAlerts(checks: Check[], settings: Parameters<typeof plannedFires>[1]): number {
  const today = todayIso();
  return checks.reduce((n, check) => n + plannedFires(check, settings).filter((f) => f.date === today).length, 0);
}
