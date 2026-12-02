import { Outlet, createFileRoute } from "@tanstack/react-router";
import { AddExpenseProvider } from "@/components/AddExpense";
import { BottomNav, MobileHeader, Sidebar } from "@/components/AppShell";
import { Toaster } from "@/components/Toaster";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

function AppLayout() {
  return (
    <AddExpenseProvider>
      <div className="min-h-screen bg-bg text-ink lg:pl-64">
        <Sidebar />
        <MobileHeader />
        <main className="mx-auto max-w-6xl px-4 pt-5 pb-32 sm:px-6 lg:px-10 lg:pt-8 lg:pb-12">
          <Outlet />
        </main>
        <BottomNav />
        <Toaster />
      </div>
    </AddExpenseProvider>
  );
}
