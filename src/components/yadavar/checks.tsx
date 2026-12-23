import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { dueLabel, formatJalaliShort, latinDigits, todayIso } from "@/lib/yadavar/dates";
import { STATUS_LABEL, type Check, type Kind, type Status } from "@/lib/yadavar/model";
import { useYadavar } from "@/lib/yadavar/store";
import { KindMark, Money, StatusMark } from "./bits";

type Filter = "all" | "payable" | "receivable" | "pending" | "bounced";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "payable", label: "پرداختی" },
  { id: "receivable", label: "دریافتی" },
  { id: "pending", label: "در جریان" },
  { id: "bounced", label: "برگشتی" },
];

function matchFilter(check: Check, filter: Filter): boolean {
  if (filter === "all") return true;
  if (filter === "payable" || filter === "receivable") return check.kind === (filter as Kind);
  return check.status === (filter as Status);
}

export function ChecksView({ onOpen }: { onOpen: (id: string) => void }) {
  const checks = useYadavar((s) => s.checks);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const today = todayIso();
  const q = latinDigits(query).trim().toLowerCase();

  const list = useMemo(() => {
    return checks
      .filter((c) => matchFilter(c, filter))
      .filter((c) => {
        if (!q) return true;
        const amount = String(c.amount);
        return c.party.toLowerCase().includes(query.trim().toLowerCase()) || amount.includes(q) || latinDigits(c.party).includes(q);
      })
      .slice()
      .sort((a, b) => {
        if (a.status !== b.status) {
          const rank = (s: Status) => (s === "pending" ? 0 : s === "bounced" ? 1 : 2);
          return rank(a.status) - rank(b.status);
        }
        return a.due.localeCompare(b.due);
      });
  }, [checks, filter, q, query]);

  return (
    <div className="px-4 pb-4 pt-5">
      <h1 className="text-2xl font-extrabold tracking-tight">همه چک‌ها</h1>
      <label className="mt-4 flex h-12 items-center gap-2 rounded-2xl border border-line bg-surface px-3 focus-within:border-ink">
        <Search className="size-4 text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="طرف حساب یا مبلغ"
          className="h-full w-full bg-transparent text-base outline-none placeholder:text-muted"
        />
      </label>
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
        {FILTERS.map((item) => {
          const on = item.id === filter;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`h-10 shrink-0 rounded-full px-4 text-sm font-medium ${on ? "bg-ink text-on-ink" : "border border-line bg-surface text-ink"}`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted">{new Intl.NumberFormat("fa-IR").format(list.length)} چک</p>
      {list.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-line bg-surface px-4 py-8 text-center text-sm text-muted">چکی با این فیلتر پیدا نشد.</p>
      ) : (
        <ul className="mt-2 overflow-hidden rounded-2xl border border-line bg-surface">
          {list.map((check, index) => {
            const label = check.status === "pending" ? dueLabel(check.due, today).text : STATUS_LABEL[check.status];
            return (
              <li key={check.id} className={index ? "border-t border-line" : ""}>
                <button type="button" onClick={() => onOpen(check.id)} className="flex w-full items-center gap-3 px-3 py-3 text-start">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-semibold">{check.party}</span>
                      <KindMark kind={check.kind} />
                    </span>
                    <span className="mt-1 flex items-center gap-2 text-xs text-muted">
                      <span>{formatJalaliShort(check.due)}</span>
                      <StatusMark status={check.status} />
                      <span>{label}</span>
                    </span>
                  </span>
                  <Money amount={check.amount} unit={false} className={`shrink-0 font-bold ${check.status === "cleared" ? "text-muted" : ""}`} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
