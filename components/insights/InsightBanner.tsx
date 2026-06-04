"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Info, AlertCircle, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import type { Insight } from "@/types/database";

interface Props {
  insight: Insight;
  onDismiss: (id: string) => void;
}

const configs = {
  info: {
    Icon: Info,
    bg: "bg-blue-500/10 border-blue-500/20",
    icon: "text-blue-400",
  },
  warning: {
    Icon: AlertTriangle,
    bg: "bg-warning/10 border-warning/20",
    icon: "text-warning",
  },
  alert: {
    Icon: AlertCircle,
    bg: "bg-danger/10 border-danger/20",
    icon: "text-danger",
  },
};

export function InsightBanner({ insight, onDismiss }: Props) {
  const { Icon, bg, icon } = configs[insight.severity];

  async function dismiss() {
    onDismiss(insight.id);
    const supabase = createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from("insights") as any)
      .update({ is_read: true })
      .eq("id", insight.id);
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 40, height: 0 }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.4}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 80) dismiss();
      }}
      className={cn(
        "flex items-start gap-3 p-4 rounded-[var(--radius-xl)] border",
        "cursor-grab active:cursor-grabbing select-none",
        bg
      )}
    >
      <Icon className={cn("w-4 h-4 flex-shrink-0 mt-0.5", icon)} />
      <p className="text-sm text-[var(--text-secondary)] flex-1 leading-relaxed">
        {insight.message}
      </p>
      <button
        onClick={dismiss}
        className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors flex-shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
