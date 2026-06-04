"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useUserStore } from "@/store/user";
import { Button } from "@/components/ui/Button";

export function LogoutButton() {
  const router = useRouter();
  const reset = useUserStore((s) => s.reset);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    reset();
    router.push("/auth/login");
  }

  return (
    <Button variant="danger" fullWidth onClick={handleLogout}>
      <LogOut className="w-4 h-4" />
      Cerrar sesión
    </Button>
  );
}
