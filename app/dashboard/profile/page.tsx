import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "./LogoutButton";
import { DEMO_PROFILE } from "@/lib/demo";
import type { User } from "@/types/database";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const profile = DEMO_PROFILE;
    return (
      <div className="px-4 pt-12 pb-4 max-w-lg mx-auto">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] mb-6">
          Perfil
        </h1>
        <div className="flex flex-col gap-4">
          <div className="p-5 rounded-[var(--radius-2xl)] bg-[var(--surface)]">
            <div className="w-16 h-16 rounded-full bg-[var(--primary)] flex items-center justify-center mb-4">
              <span className="font-display text-2xl font-bold text-white">
                {profile.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {profile.name}
            </h2>
            <p className="text-[var(--text-muted)] text-sm">sin cuenta activa</p>
            <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--primary)]/10">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
              <span className="text-xs font-medium text-[var(--primary)]">
                Vault Junior
              </span>
            </div>
          </div>
          <div className="p-4 rounded-[var(--radius-xl)] bg-[var(--surface)]">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-muted)]">Edad</span>
              <span className="text-[var(--text-primary)] font-medium">
                {profile.age} años
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { data: rawProfile } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!rawProfile) redirect("/onboarding");

  const profile = rawProfile as User;

  return (
    <div className="px-4 pt-12 pb-4 max-w-lg mx-auto">
      <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] mb-6">
        Perfil
      </h1>

      <div className="flex flex-col gap-4">
        <div className="p-5 rounded-[var(--radius-2xl)] bg-[var(--surface)]">
          <div className="w-16 h-16 rounded-full bg-[var(--primary)] flex items-center justify-center mb-4">
            <span className="font-display text-2xl font-bold text-white">
              {profile.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            {profile.name}
          </h2>
          <p className="text-[var(--text-muted)] text-sm">{user.email}</p>
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--primary)]/10">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
            <span className="text-xs font-medium text-[var(--primary)]">
              Vault {profile.mode === "junior" ? "Junior" : "Pro"}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-[var(--radius-xl)] bg-[var(--surface)]">
          <div className="flex justify-between text-sm">
            <span className="text-[var(--text-muted)]">Edad</span>
            <span className="text-[var(--text-primary)] font-medium">
              {profile.age} años
            </span>
          </div>
        </div>

        <LogoutButton />
      </div>
    </div>
  );
}
