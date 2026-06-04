import type { LucideIcon } from "lucide-react";
import * as LucideIcons from "lucide-react";

export function getLucideIcon(name: string, fallback: LucideIcon): LucideIcon {
  const icons = LucideIcons as unknown as Record<string, LucideIcon>;
  const icon = icons[name];
  if (typeof icon === "function") return icon;
  return fallback;
}
