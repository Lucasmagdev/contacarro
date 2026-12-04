import { CircleDot, FileText, Landmark, Pencil, ShieldCheck, Wrench, type LucideIcon } from "lucide-react";
import type { ReminderStatus, ReminderView } from "@/data/selectors";
import type { ReminderKind } from "@/data/types";

const KIND_ICON: Record<ReminderKind, LucideIcon> = {
  service: Wrench,
  tires: CircleDot,
  insurance: ShieldCheck,
  tax: Landmark,
  license: FileText,
};

export const STATUS_META: Record<ReminderStatus, { label: string; chip: string; icon: string }> = {
  overdue: { label: "Atrasados", chip: "text-danger", icon: "bg-danger/10 text-danger" },
  soon: { label: "Próximos", chip: "text-warn", icon: "bg-warn/10 text-warn" },
  ok: { label: "Futuros", chip: "text-ok", icon: "bg-surface-2 text-muted" },
};

export function ReminderItem({ reminder, onEdit }: { reminder: ReminderView; onEdit?: () => void }) {
  const Icon = KIND_ICON[reminder.kind];
  const status = STATUS_META[reminder.status];
  return (
    <article className="bg-surface px-4 py-3.5">
      <div className="flex items-start gap-3">
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${status.icon}`}>
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] leading-5 font-bold">{reminder.title}</h3>
            <span className="flex shrink-0 items-center gap-1">
              <span className={`text-xs font-bold ${status.chip}`}>{reminder.remainingLabel}</span>
              {onEdit && (
                <button
                  type="button"
                  onClick={onEdit}
                  aria-label={`Editar ${reminder.title}`}
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
            </span>
          </div>
          <p className="num mt-0.5 text-sm font-medium text-muted">{reminder.targetLabel}</p>
        </div>
      </div>
    </article>
  );
}
