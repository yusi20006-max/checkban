import { X, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { formatGrouped } from "@/lib/yadavar/dates";
import { KIND_LABEL, STATUS_LABEL, type Kind, type Status } from "@/lib/yadavar/model";

export function Money({
  amount,
  className = "",
  unit = true,
}: {
  amount: number;
  className?: string;
  unit?: boolean;
}) {
  return (
    <span className={`tnum ${className}`}>
      {formatGrouped(amount)}
      {unit ? <span className="ms-1 text-xs font-medium text-muted">تومان</span> : null}
    </span>
  );
}

export function KindMark({ kind }: { kind: Kind }) {
  const pay = kind === "payable";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
        pay ? "bg-pay-soft text-pay" : "bg-rec-soft text-rec"
      }`}
    >
      {KIND_LABEL[kind]}
    </span>
  );
}

export function StatusMark({ status }: { status: Status }) {
  const map: Record<Status, string> = {
    pending: "bg-chip text-ink",
    cleared: "bg-chip text-muted",
    bounced: "bg-alert-soft text-alert",
  };
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${map[status]}`}>{STATUS_LABEL[status]}</span>;
}

export function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full border border-line bg-surface text-ink"
    >
      {children}
    </button>
  );
}

export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-dvh w-full max-w-md overflow-y-auto rounded-t-3xl border border-line bg-surface"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-4 py-3">
          <h2 className="text-base font-bold">{title}</h2>
          <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-full text-muted" aria-label="بستن">
            <X className="size-5" />
          </button>
        </div>
        <div className="px-4 py-4">{children}</div>
      </div>
    </div>
  );
}

export function Subpage({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-40 flex justify-center bg-canvas">
      <div className="flex h-dvh w-full max-w-md flex-col bg-canvas">
        <header className="flex items-center gap-1 border-b border-line bg-surface px-2 py-2">
          <button type="button" onClick={onClose} className="grid size-11 place-items-center" aria-label="بازگشت">
            <ChevronRight className="size-5" />
          </button>
          <h2 className="text-base font-bold">{title}</h2>
        </header>
        <div className="flex-1 overflow-y-auto px-4 py-4">{children}</div>
      </div>
    </div>
  );
}
