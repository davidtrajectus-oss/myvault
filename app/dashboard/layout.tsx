import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BottomNav } from "@/components/layout/BottomNav";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { ToastContainer } from "@/components/ui/Toast";
import type { User, UserMode } from "@/types/database";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let mode: UserMode = "junior";

  if (user) {
    const { data: profile } = await supabase
      .from("users")
      .select("mode")
      .eq("id", user.id)
      .single();

    if (!profile) redirect("/onboarding");

    mode = (profile as Pick<User, "mode">).mode;
  }

  return (
    <ThemeProvider initialMode={mode}>
      <div
        data-theme={mode}
        className="min-h-screen bg-[var(--bg)] pb-20"
      >
        {children}
        <BottomNav />
        <ToastContainer />
      </div>
    </ThemeProvider>
  );
}
