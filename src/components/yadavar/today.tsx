import { toast } from "sonner";
import { dueLabel, faDigits, formatJalali, todayIso } from "@/lib/yadavar/dates";
import { KIND_LABEL, inNextDays, type Check } from "@/lib/yadavar/model";
import { useYadavar } from "@/lib/yadavar/store";
import { KindMark, Money } from "./bits";

export function TodayView({ onOpen }: { onOpen: (id: string) => void }) {
  const checks = useYadavar((s) => s.checks);
  const setStatus = useYadavar((s) => s.setStatus);
  const snoozeNext = useYadavar((s) => s.snoozeNext);
  const today = todayIso();
  const pending = checks
    .filter((c) => c.status === "pending")
    .slice()
    .sort((a, b) => a.due.localeCompare(b.due));
  const pay = sum(pending.filter((c) => c.kind === "payable" && inNextDays(c.due, today, 7)));
  const rec = sum(pending.filter((c) => c.kind === "receivable" && inNextDays(c.due, today, 7)));
  const payCount = pending.filter((c) => c.kind === "payable" && inNextDays(c.due, today, 7)).length;
  const recCount = pending.filter((c) => c.kind === "receivable" && inNextDays(c.due, today, 7)).length;
  const nearest = pending[0] ?? null;
  const soon = pending.slice(0, 3);

  return (
    <div className="px-4 pb-4 pt-5">
      <p className="text-sm text-muted">{formatJalali(today, true)}</p>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight">امروز</h1>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Summary label="پرداختی ۷ روز" amount={pay} count={payCount} tone="pay" />
        <Summary label="دریافتی ۷ روز" amount={rec} count={recCount} tone="rec" />
      </div>

      {nearest ? (
        <Nearest
          check={nearest}
          today={today}
          onOpen={() => onOpen(nearest.id)}
          onClear={() => {
            setStatus(nearest.id, "cleared");
            toast.success("چک پاس شد");
          }}
          onSnooze={() => {
            snoozeNext(nearest.id);
            toast.success("یادآوری به نوبت بعد رفت");
          }}
        />
      ) : (
        <p className="mt-4 rounded-2xl border border-line bg-surface px-4 py-8 text-center text-sm text-muted">
          چک درجریانی ندارید. با دکمهٔ + یکی ثبت کنید.
        </p>
      )}

      <h2 className="mb-2 mt-6 text-sm font-bold">چک‌های پیش‌رو</h2>
      {pending.length === 0 ? (
        <p className="text-sm text-muted">موردی در تایم‌لاین نیست.</p>
      ) : (
        <ol className="overflow-hidden rounded-2xl border border-line bg-surface">
          {pending.map((check, index) => {
            const label = dueLabel(check.due, today);
            return (
              <li key={check.id} className={index > 0 ? "border-t border-line" : ""}>
                <button type="button" onClick={() => onOpen(check.id)} className="flex w-full items-center gap-3 px-3 py-3 text-start">
                  <span className={`h-10 w-1 rounded-full ${check.kind === "payable" ? "bg-pay" : "bg-rec"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{check.party}</span>
                    <span className={`mt-0.5 block text-xs ${label.urgent ? "text-alert" : "text-muted"}`}>{label.text}</span>
                  </span>
                  <span className="text-end">
                    <Money amount={check.amount} unit={false} className="block text-sm font-bold" />
                    <span className="text-xs text-muted">{KIND_LABEL[check.kind]}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}

      <section className="mt-4 rounded-2xl border border-dashed border-line bg-surface p-4">
        <p className="text-xs font-medium text-muted">ویجت صفحهٔ اصلی</p>
        <p className="mt-1 text-sm font-bold">جمع ۷ روز آینده و ۳ چک نزدیک</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-pay-soft px-3 py-2">
            <p className="text-xs text-pay">پرداختی</p>
            <Money amount={pay} unit={false} className="text-sm font-bold text-pay" />
          </div>
          <div className="rounded-xl bg-rec-soft px-3 py-2">
            <p className="text-xs text-rec">دریافتی</p>
            <Money amount={rec} unit={false} className="text-sm font-bold text-rec" />
          </div>
        </div>
        <ul className="mt-3 space-y-2">
          {soon.length === 0 ? <li className="text-sm text-muted">چکی نزدیک نیست.</li> : null}
          {soon.map((check) => (
            <li key={check.id} className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate">{check.party}</span>
              <span className="tnum shrink-0 font-semibold">{dueLabel(check.due, today).text}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function sum(list: Check[]): number {
  return list.reduce((acc, c) => acc + c.amount, 0);
}

function Summary({
  label,
  amount,
  count,
  tone,
}: {
  label: string;
  amount: number;
  count: number;
  tone: "pay" | "rec";
}) {
  const pay = tone === "pay";
  return (
    <article className="rounded-2xl border border-line bg-surface p-3">
      <span className={`mb-3 block h-1 w-8 rounded-full ${pay ? "bg-pay" : "bg-rec"}`} />
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-2 text-lg font-extrabold leading-none">
        <Money amount={amount} unit={false} />
      </p>
      <p className={`mt-2 text-xs font-medium ${pay ? "text-pay" : "text-rec"}`}>
        {new Intl.NumberFormat("fa-IR").format(count)} فقره
      </p>
    </article>
  );
}

function Nearest({
  check,
  today,
  onOpen,
  onClear,
  onSnooze,
}: {
  check: Check;
  today: string;
  onOpen: () => void;
  onClear: () => void;
  onSnooze: () => void;
}) {
  const label = dueLabel(check.due, today);
  const pay = check.kind === "payable";
  return (
    <article className={`mt-3 rounded-3xl border bg-surface p-4 ${label.urgent ? "border-alert" : "border-line"}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted">نزدیک‌ترین سررسید</p>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${label.urgent ? "bg-alert-soft text-alert" : pay ? "bg-pay-soft text-pay" : "bg-rec-soft text-rec"}`}>
          {label.text}
        </span>
      </div>
      <button type="button" onClick={onOpen} className="mt-3 block w-full text-start">
        <span className="flex items-center gap-2">
          <span className="text-lg font-bold">{check.party}</span>
          <KindMark kind={check.kind} />
        </span>
        <span className="mt-2 block text-3xl font-extrabold leading-none tracking-tight">
          <Money amount={check.amount} />
        </span>
        <span className="mt-2 block truncate text-xs text-muted">
          {check.bank || "بدون بانک"}
          {check.sayadi ? ` · ${faDigits(check.sayadi)}` : ""}
        </span>
      </button>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={onClear} className="h-11 rounded-2xl border border-line text-sm font-semibold">
          پاس شد
        </button>
        <button type="button" onClick={onSnooze} className="h-11 rounded-2xl bg-ink text-sm font-semibold text-on-ink">
          یادآوری بعدی
        </button>
      </div>
    </article>
  );
}
