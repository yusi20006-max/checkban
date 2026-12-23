import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  MONTHS,
  WEEK_SHORT,
  faDigits,
  formatJalaliShort,
  fromIso,
  monthGrid,
  monthLength,
  todayIso,
  weekdaySat0,
} from "@/lib/yadavar/dates";
import type { Check } from "@/lib/yadavar/model";
import { useYadavar } from "@/lib/yadavar/store";
import { Money } from "./bits";

export function CalendarView({ onOpen }: { onOpen: (id: string) => void }) {
  const checks = useYadavar((s) => s.checks);
  const today = todayIso();
  const now = fromIso(today);
  const [cursor, setCursor] = useState({ jy: now.jy, jm: now.jm });
  const [selected, setSelected] = useState(today);
  const cells = useMemo(() => monthGrid(cursor.jy, cursor.jm), [cursor]);
  const byDay = useMemo(() => {
    const map = new Map<string, Check[]>();
    for (const check of checks) {
      const list = map.get(check.due) ?? [];
      list.push(check);
      map.set(check.due, list);
    }
    return map;
  }, [checks]);
  const dayChecks = (byDay.get(selected) ?? []).slice().sort((a, b) => a.party.localeCompare(b.party, "fa"));

  function shift(delta: number) {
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
      return { jy, jm };
    });
  }

  return (
    <div className="px-4 pb-4 pt-5">
      <h1 className="text-2xl font-extrabold tracking-tight">تقویم</h1>
      <div className="mt-4 rounded-2xl border border-line bg-surface p-3">
        <div className="mb-3 flex items-center justify-between">
          <button type="button" onClick={() => shift(-1)} className="grid size-11 place-items-center rounded-full" aria-label="ماه قبل">
            <ChevronRight className="size-5" />
          </button>
          <p className="text-base font-bold">
            {MONTHS[cursor.jm - 1]} {faDigits(cursor.jy)}
          </p>
          <button type="button" onClick={() => shift(1)} className="grid size-11 place-items-center rounded-full" aria-label="ماه بعد">
            <ChevronLeft className="size-5" />
          </button>
        </div>
        <div className="grid grid-cols-7 text-center text-xs text-muted">
          {WEEK_SHORT.map((d) => (
            <div key={d} className="py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((cell, i) => {
            if (!cell.iso || cell.jd == null) return <div key={`e-${i}`} className="h-12" />;
            const list = byDay.get(cell.iso) ?? [];
            const pay = list.some((c) => c.kind === "payable" && c.status !== "bounced");
            const rec = list.some((c) => c.kind === "receivable" && c.status !== "bounced");
            const bad = list.some((c) => c.status === "bounced");
            const isToday = cell.iso === today;
            const isSel = cell.iso === selected;
            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => setSelected(cell.iso!)}
                className={`flex h-12 flex-col items-center justify-center rounded-xl text-sm ${
                  isSel ? "bg-ink text-on-ink" : isToday ? "font-bold text-ink" : "text-ink"
                }`}
              >
                <span className="tnum leading-none">{faDigits(cell.jd)}</span>
                <span className="mt-1 flex h-1.5 gap-0.5">
                  {pay ? <i className={`size-1.5 rounded-full ${isSel ? "bg-pay-soft" : "bg-pay"}`} /> : null}
                  {rec ? <i className={`size-1.5 rounded-full ${isSel ? "bg-rec-soft" : "bg-rec"}`} /> : null}
                  {bad ? <i className={`size-1.5 rounded-full ${isSel ? "bg-on-ink" : "bg-alert"}`} /> : null}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-center text-xs text-muted">
          {faDigits(monthLength(cursor.jy, cursor.jm))} روز · نقطهٔ کهربایی پرداختی، سبز دریافتی، قرمز برگشتی
        </p>
      </div>

      <h2 className="mb-2 mt-5 text-sm font-bold">
        {selected === today ? "امروز" : formatJalaliShort(selected)}
        <span className="ms-2 font-medium text-muted">{WEEK_SHORT[weekdaySat0(selected)]}</span>
      </h2>
      {dayChecks.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface px-4 py-6 text-center text-sm text-muted">چکی در این روز نیست.</p>
      ) : (
        <ul className="overflow-hidden rounded-2xl border border-line bg-surface">
          {dayChecks.map((check, index) => (
            <li key={check.id} className={index ? "border-t border-line" : ""}>
              <button type="button" onClick={() => onOpen(check.id)} className="flex w-full items-center justify-between gap-3 px-3 py-3 text-start">
                <span>
                  <span className="block font-semibold">{check.party}</span>
                  <span className={`text-xs ${check.kind === "payable" ? "text-pay" : "text-rec"}`}>
                    {check.kind === "payable" ? "پرداختی" : "دریافتی"}
                    {check.status === "bounced" ? " · برگشتی" : check.status === "cleared" ? " · پاس‌شده" : ""}
                  </span>
                </span>
                <Money amount={check.amount} unit={false} className="font-bold" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
