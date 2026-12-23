import { useEffect, useState, type ReactNode } from "react";
import { Bell, CalendarDays, List, Plus, Settings, LayoutDashboard } from "lucide-react";
import { Toaster } from "sonner";
import { formatGrouped, formatJalaliShort, todayIso } from "@/lib/yadavar/dates";
import { inNextDays, plannedFires } from "@/lib/yadavar/model";
import { useYadavar } from "@/lib/yadavar/store";
import { CalendarView } from "./calendar";
import { ChecksView } from "./checks";
import { AlertsSheet, CheckDetail, QuickAdd, SettingsSheet, countTodayAlerts } from "./overlays";
import { TodayView } from "./today";
import { IconButton } from "./bits";

type Tab = "today" | "calendar" | "checks";

export function YadavarApp() {
  const ready = useYadavar((s) => s.ready);
  const hydrate = useYadavar((s) => s.hydrate);
  const checks = useYadavar((s) => s.checks);
  const settings = useYadavar((s) => s.settings);
  const [tab, setTab] = useState<Tab>("today");
  const [addOpen, setAddOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);

  const [booted, setBooted] = useState(false);
  useEffect(() => {
    hydrate();
    setBooted(true);
  }, [hydrate]);

  const alerts = ready ? countTodayAlerts(checks, settings) : 0;

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <div className="mx-auto w-full max-w-5xl lg:grid lg:grid-cols-2">
        <section className="relative mx-auto flex h-dvh w-full min-w-0 max-w-md flex-col overflow-hidden bg-canvas lg:max-w-none lg:border-e lg:border-line">
          <header className="flex items-center justify-between px-4 pt-4">
            <div>
              <p className="text-xs font-medium text-muted">دفتر چک</p>
              <p className="text-lg font-extrabold">چک‌بان</p>
            </div>
            <div className="flex gap-2">
              <span className="relative">
                <IconButton label="اعلان‌ها" onClick={() => setAlertsOpen(true)}>
                  <Bell className="size-5" />
                </IconButton>
                {alerts > 0 ? (
                  <span className="tnum absolute -top-1 -start-1 grid min-w-5 place-items-center rounded-full bg-alert px-1 text-xs font-bold text-on-ink">
                    {formatGrouped(alerts)}
                  </span>
                ) : null}
              </span>
              <IconButton label="تنظیمات" onClick={() => setSettingsOpen(true)}>
                <Settings className="size-5" />
              </IconButton>
            </div>
          </header>

          <div className="min-w-0 flex-1 overflow-y-auto pb-28">
            {!ready ? <Skeleton /> : null}
            {ready && tab === "today" ? <TodayView onOpen={setDetailId} /> : null}
            {ready && tab === "calendar" ? <CalendarView onOpen={setDetailId} /> : null}
            {ready && tab === "checks" ? <ChecksView onOpen={setDetailId} /> : null}
          </div>

          <div className="sticky bottom-0 z-10 border-t border-line bg-surface">
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="absolute bottom-full start-4 mb-3 grid size-14 place-items-center rounded-full bg-ink text-on-ink"
              aria-label="ثبت چک"
            >
              <Plus className="size-6" />
            </button>
            <nav className="grid grid-cols-3 pb-2">
              <TabButton id="today" current={tab} onSelect={setTab} label="امروز" icon={<LayoutDashboard className="size-5" />} />
              <TabButton id="calendar" current={tab} onSelect={setTab} label="تقویم" icon={<CalendarDays className="size-5" />} />
              <TabButton id="checks" current={tab} onSelect={setTab} label="چک‌ها" icon={<List className="size-5" />} />
            </nav>
          </div>
        </section>

        <aside className="hidden h-dvh overflow-y-auto px-8 py-8 lg:block">
          <DeskSide />
        </aside>
      </div>

      {addOpen ? <QuickAdd onClose={() => setAddOpen(false)} /> : null}
      {settingsOpen ? <SettingsSheet onClose={() => setSettingsOpen(false)} /> : null}
      {alertsOpen ? (
        <AlertsSheet
          onClose={() => setAlertsOpen(false)}
          onOpen={(id) => {
            setAlertsOpen(false);
            setDetailId(id);
          }}
        />
      ) : null}
      {detailId ? <CheckDetail id={detailId} onClose={() => setDetailId(null)} /> : null}
      {booted ? <Toaster position="top-center" dir="rtl" /> : null}
    </div>
  );
}

function TabButton({
  id,
  current,
  onSelect,
  label,
  icon,
}: {
  id: Tab;
  current: Tab;
  onSelect: (id: Tab) => void;
  label: string;
  icon: ReactNode;
}) {
  const on = id === current;
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${on ? "text-ink" : "text-muted"}`}
    >
      {icon}
      {label}
    </button>
  );
}

function Skeleton() {
  return (
    <div className="space-y-3 px-4 py-5">
      <div className="h-4 w-32 rounded-full bg-line" />
      <div className="h-8 w-24 rounded-full bg-line" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-28 rounded-2xl bg-line" />
        <div className="h-28 rounded-2xl bg-line" />
      </div>
      <div className="h-48 rounded-3xl bg-line" />
    </div>
  );
}

function DeskSide() {
  const checks = useYadavar((s) => s.checks);
  const settings = useYadavar((s) => s.settings);
  const ready = useYadavar((s) => s.ready);
  if (!ready) return null;
  const today = todayIso();
  const pending = checks.filter((c) => c.status === "pending");
  const pay = pending.filter((c) => c.kind === "payable" && inNextDays(c.due, today, 7)).reduce((n, c) => n + c.amount, 0);
  const rec = pending.filter((c) => c.kind === "receivable" && inNextDays(c.due, today, 7)).reduce((n, c) => n + c.amount, 0);
  const upcoming = pending
    .flatMap((check) => plannedFires(check, settings).filter((f) => f.date >= today).map((fire) => ({ check, fire })))
    .sort((a, b) => a.fire.date.localeCompare(b.fire.date))
    .slice(0, 5);

  return (
    <div className="sticky top-8 space-y-4">
      <div>
        <p className="text-xs font-medium text-muted">نمای ویجت</p>
        <h2 className="mt-1 text-2xl font-extrabold">هفت روز آینده</h2>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <article className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-xs text-pay">پرداختی</p>
          <p className="tnum mt-2 text-xl font-extrabold">{formatGrouped(pay)}</p>
        </article>
        <article className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-xs text-rec">دریافتی</p>
          <p className="tnum mt-2 text-xl font-extrabold">{formatGrouped(rec)}</p>
        </article>
      </div>
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h3 className="text-sm font-bold">نزدیک‌ترین اعلان‌ها</h3>
        <ul className="mt-3 space-y-3">
          {upcoming.length === 0 ? <li className="text-sm text-muted">برنامه‌ای نیست.</li> : null}
          {upcoming.map(({ check, fire }) => (
            <li key={`${check.id}-${fire.date}`} className="flex items-start justify-between gap-3 text-sm">
              <span>
                <span className="block font-semibold">{check.party}</span>
                <span className="text-xs text-muted">
                  {fire.offset === 0 ? "روز سررسید" : fire.offset == null ? "موکول‌شده" : `${formatGrouped(fire.offset)} روز قبل`}
                </span>
              </span>
              <span className="tnum shrink-0 text-muted">{fire.date === today ? "امروز" : formatJalaliShort(fire.date)}</span>
            </li>
          ))}
        </ul>
      </section>
      <p className="text-sm leading-6 text-muted">
        پروفایل حساس برای چک سنگین، استاندارد برای کار روزمره، و سبک برای مبالغ خرد. ساعت سکوت اعلان را به صبح می‌اندازد. خروجی JSON برای بکاپ و CSV برای اکسل همین‌جاست، کنار زنگوله.
      </p>
    </div>
  );
}
