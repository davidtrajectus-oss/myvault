import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BottomNav } from "@/components/layout/BottomNav";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { ToastContainer } from "@/components/ui/Toast";
import type { User } from "@/types/database";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("users")
    .select("mode")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/onboarding");

  const typedProfile = profile as Pick<User, "mode">;

  return (
    <ThemeProvider initialMode={typedProfile.mode}>
      <div
        data-theme={typedProfile.mode}
        className="min-h-screen bg-[var(--bg)] pb-20"
      >
        {children}
        <BottomNav />
        <ToastContainer />
      </div>
    </ThemeProvider>
  );
}
