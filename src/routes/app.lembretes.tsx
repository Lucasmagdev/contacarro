import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { NoVehicle } from "@/components/NoVehicle";
import { ReminderItem, STATUS_META } from "@/components/ReminderItem";
import { useDashboard, type ReminderStatus } from "@/data/selectors";

export const Route = createFileRoute("/app/lembretes")({
  head: () => ({ meta: [{ title: "Lembretes · ContaCarro" }] }),
  component: RemindersPage,
});

const ORDER: ReminderStatus[] = ["overdue", "soon", "ok"];

function RemindersPage() {
  const dashboard = useDashboard();
  if (!dashboard) {
    return (
      <>
        <PageHeader title="Lembretes" />
        <NoVehicle compact />
      </>
    );
  }
  const { reminders, vehicle } = dashboard;
  return (
    <>
      <PageHeader title="Lembretes" description={`Manutenção e documentos de ${vehicle.nickname}, por km ou por data`} />
      {reminders.length ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-5 [&>*]:min-w-0">
          {ORDER.map((status) => {
            const list = reminders.filter((r) => r.status === status);
            return (
              <section key={status} aria-labelledby={`st-${status}`}>
                <h2 id={`st-${status}`} className="mb-3 flex items-center gap-2 text-base font-bold">
                  {STATUS_META[status].label}
                  <span className={`num rounded-full px-2 py-0.5 text-xs font-bold ${STATUS_META[status].chip}`}>{list.length}</span>
                </h2>
                {list.length ? (
                  <div className="grid gap-3">
                    {list.map((r) => (
                      <ReminderItem key={r.id} reminder={r} />
                    ))}
                  </div>
                ) : (
                  <p className="rounded-2xl bg-surface p-4 text-sm text-muted ring-1 ring-line">Nada por aqui.</p>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <p className="rounded-3xl bg-surface p-8 text-center text-muted ring-1 ring-line">Nenhum lembrete para este carro.</p>
      )}
    </>
  );
}
