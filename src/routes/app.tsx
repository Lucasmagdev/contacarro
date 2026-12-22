import { Outlet, createFileRoute } from "@tanstack/react-router";
import { AddExpenseProvider } from "@/components/AddExpense";
import { BottomNav, MobileHeader, Sidebar } from "@/components/AppShell";
import { AuthGate } from "@/components/AuthGate";
import { EmailVerifyBanner } from "@/components/EmailVerifyBanner";
import { Toaster } from "@/components/Toaster";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

function AppLayout() {
  return (
    <AuthGate>
      <AddExpenseProvider>
        <div className="min-h-screen bg-bg text-ink lg:pl-60">
          <Sidebar />
          <MobileHeader />
          <main className="mx-auto max-w-5xl px-4 pt-4 pb-28 sm:px-6 lg:px-8 lg:pt-7 lg:pb-12">
            <EmailVerifyBanner />
            <Outlet />
          </main>
          <BottomNav />
          <Toaster />
        </div>
      </AddExpenseProvider>
    </AuthGate>
  );
}
