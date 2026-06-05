"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { create } from "zustand";

type ToastType = "success" | "error" | "warning";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
  action?: { label: string; onClick: () => void };
}

interface ToastStore {
  toasts: Toast[];
  push: (message: string, type?: ToastType, opts?: Pick<Toast, "duration" | "action">) => string;
  remove: (id: string) => void;
}

export const useToast = create<ToastStore>((set) => ({
  toasts: [],
  push: (message, type = "success", opts) => {
    const id = crypto.randomUUID();
    set((s) => ({
      toasts: [...s.toasts, { id, message, type, ...opts }],
    }));
    return id;
  },
  remove: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

const icons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle className="w-4 h-4 text-success" />,
  error: <XCircle className="w-4 h-4 text-danger" />,
  warning: <AlertTriangle className="w-4 h-4 text-warning" />,
};

function ToastItem({ toast }: { toast: Toast }) {
  const remove = useToast((s) => s.remove);
  const duration = toast.duration ?? (toast.action ? 4000 : 2000);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => remove(toast.id), duration);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [toast.id, duration, remove]);

  function handleAction() {
    if (timerRef.current) clearTimeout(timerRef.current);
    toast.action?.onClick();
    remove(toast.id);
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-[var(--radius-lg)] shadow-card",
        "bg-[var(--surface)] border border-[var(--surface-2)]",
        "text-[var(--text-primary)] text-sm font-body min-w-[240px] max-w-[340px]"
      )}
    >
      {icons[toast.type]}
      <span className="flex-1">{toast.message}</span>
      {toast.action && (
        <button
          onClick={handleAction}
          className="text-[var(--primary)] font-semibold text-xs hover:opacity-80 transition-opacity flex-shrink-0"
        >
          {toast.action.label}
        </button>
      )}
      <button
        onClick={() => remove(toast.id)}
        className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}

export function ToastContainer() {
  const toasts = useToast((s) => s.toasts);

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 items-center pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
