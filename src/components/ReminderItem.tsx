import { CircleDot, FileText, Landmark, ShieldCheck, Wrench, type LucideIcon } from "lucide-react";
import type { ReminderStatus, ReminderView } from "@/data/selectors";
import type { ReminderKind } from "@/data/types";

const KIND_ICON: Record<ReminderKind, LucideIcon> = {
  service: Wrench,
  tires: CircleDot,
  insurance: ShieldCheck,
  tax: Landmark,
  license: FileText,
};

export const STATUS_META: Record<ReminderStatus, { label: string; chip: string; bar: string; icon: string }> = {
  overdue: { label: "Atrasado", chip: "bg-danger/12 text-danger", bar: "bg-fines", icon: "bg-danger/12 text-danger" },
  soon: { label: "Em breve", chip: "bg-warn/14 text-warn", bar: "bg-maintenance", icon: "bg-warn/14 text-warn" },
  ok: { label: "Em dia", chip: "bg-ok/12 text-ok", bar: "bg-documents", icon: "bg-surface-2 text-muted" },
};

export function ReminderItem({ reminder }: { reminder: ReminderView }) {
  const Icon = KIND_ICON[reminder.kind];
  const status = STATUS_META[reminder.status];
  return (
    <article className="rounded-2xl bg-surface p-4 shadow-card ring-1 ring-line">
      <div className="flex items-start gap-3">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${status.icon}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] leading-5 font-bold">{reminder.title}</h3>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${status.chip}`}>{status.label}</span>
          </div>
          <p className="mt-0.5 text-sm text-muted">
            <span className="num font-semibold text-ink">{reminder.remainingLabel}</span> · {reminder.targetLabel}
          </p>
        </div>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
        <div className={`h-full rounded-full ${status.bar}`} style={{ width: `${Math.max(reminder.progress * 100, 3)}%` }} />
      </div>
    </article>
  );
}
