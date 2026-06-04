"use client";

import { useEffect } from "react";
import { useUserStore } from "@/store/user";
import type { UserMode } from "@/types/database";

interface ThemeProviderProps {
  children: React.ReactNode;
  initialMode?: UserMode;
}

export function ThemeProvider({ children, initialMode }: ThemeProviderProps) {
  const user = useUserStore((s) => s.user);
  const mode = user?.mode ?? initialMode ?? "junior";

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", mode);
  }, [mode]);

  return <>{children}</>;
}
