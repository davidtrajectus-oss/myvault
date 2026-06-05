"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Tag, TrendingUp } from "lucide-react";
import { getLucideIcon } from "@/lib/utils/icons";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/Toast";
import { formatCurrency, formatRelativeDate } from "@/lib/utils/format";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Transaction } from "@/types/database";

const CATEGORY_COLORS: Record<string, string> = {
  Comida: "#F59E0B",
  Transporte: "#3B82F6",
  Ocio: "#8B5CF6",
  Salud: "#EF4444",
  Ropa: "#EC4899",
  Suscripciones: "#6366F1",
  Ingresos: "#22C55E",
  Nómina: "#14B8A6",
  Clientes: "#F97316",
  Inversión: "#A78BFA",
  Impuestos: "#64748B",
  Otros: "#94A3B8",
};

const CATEGORY_ICONS: Record<string, string> = {
  Comida: "UtensilsCrossed",
  Transporte: "Car",
  Ocio: "Gamepad2",
  Salud: "Heart",
  Ropa: "ShoppingBag",
  Suscripciones: "CreditCard",
  Ingresos: "TrendingUp",
  Nómina: "Briefcase",
  Clientes: "Users",
  Inversión: "BarChart2",
  Impuestos: "FileText",
  Otros: "MoreHorizontal",
};

interface Props {
  transactions: Transaction[];
  vaultColor?: string;
  onAdd?: () => void;
}

function groupByDate(txs: Transaction[]): Record<string, Transaction[]> {
  return txs.reduce<Record<string, Transaction[]>>((acc, t) => {
    if (!acc[t.date]) acc[t.date] = [];
    acc[t.date].push(t);
    return acc;
  }, {});
}

export function TransactionList({ transactions, vaultColor, onAdd }: Props) {
  const push = useToast((s) => s.push);
  const remove = useToast((s) => s.remove);
  const [items, setItems] = useState(transactions);
  const [swipedId, setSwipedId] = useState<string | null>(null);

  function deleteTransaction(id: string) {
    // Optimistic remove
    const removed = items.find((t) => t.id === id);
    setItems((prev) => prev.filter((t) => t.id !== id));
    setSwipedId(null);

    let undone = false;

    const toastId = push("Movimiento eliminado.", "warning", {
      duration: 4000,
      action: {
        label: "Deshacer",
        onClick: () => {
          undone = true;
          remove(toastId);
          if (removed) setItems((prev) => [...prev, removed].sort((a, b) => b.date.localeCompare(a.date)));
        },
      },
    });

    // Wait 4s before actually deleting from DB
    setTimeout(async () => {
      if (undone) return;
      const supabase = createClient();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase.from("transactions") as any)
        .delete()
        .eq("id", id);
      if (error) {
        push("Error al eliminar.", "error");
        if (removed) setItems((prev) => [...prev, removed].sort((a, b) => b.date.localeCompare(a.date)));
      }
    }, 4000);
  }

  if (!items.length) {
    return <TransactionEmptyState onAdd={onAdd} />;
  }

  const grouped = groupByDate(items);
  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <div className="flex flex-col gap-4">
      <AnimatePresence>
        {sortedDates.map((date) => (
          <motion.div key={date} layout>
            <p className="text-xs text-[var(--text-muted)] mb-2 uppercase tracking-wider">
              {formatRelativeDate(date)}
            </p>
            <div className="flex flex-col gap-1.5">
              {grouped[date].map((tx) => {
                const iconName = CATEGORY_ICONS[tx.category] ?? "MoreHorizontal";
                const color =
                  CATEGORY_COLORS[tx.category] ?? (vaultColor ?? "#94A3B8");
                const Icon = getLucideIcon(iconName, Tag);
                const isSwipedOpen = swipedId === tx.id;

                return (
                  <motion.div
                    key={tx.id}
                    layout
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 40, height: 0 }}
                    className="relative overflow-hidden rounded-[var(--radius-lg)]"
                  >
                    <div className="absolute right-0 top-0 bottom-0 w-16 flex items-center justify-center bg-danger rounded-[var(--radius-lg)]">
                      <Trash2 className="w-4 h-4 text-white" />
                    </div>

                    <motion.div
                      drag="x"
                      dragConstraints={{ left: -64, right: 0 }}
                      dragElastic={0.1}
                      onDragEnd={(_, info) => {
                        if (info.offset.x < -48) {
                          setSwipedId(tx.id);
                        } else {
                          setSwipedId(null);
                        }
                      }}
                      animate={{ x: isSwipedOpen ? -64 : 0 }}
                      className="flex items-center gap-3 px-3 py-3 bg-[var(--surface)] rounded-[var(--radius-lg)] cursor-grab active:cursor-grabbing"
                    >
                      <div
                        className="w-9 h-9 rounded-[var(--radius)] flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: color + "20" }}
                      >
                        <Icon className="w-5 h-5" style={{ color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                          {tx.description || tx.category}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {tx.category}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className="text-sm font-semibold"
                          style={{
                            color:
                              tx.type === "income" ? "#22C55E" : "#EF4444",
                          }}
                        >
                          {tx.type === "income" ? "+" : "-"}
                          {formatCurrency(Number(tx.amount))}
                        </p>
                      </div>
                    </motion.div>

                    <AnimatePresence>
                      {isSwipedOpen && (
                        <motion.button
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          onClick={() => deleteTransaction(tx.id)}
                          className="absolute right-0 top-0 bottom-0 w-16 flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4 text-white" />
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function TransactionEmptyState({ onAdd }: { onAdd?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-16 h-16 rounded-full bg-[var(--primary)]/10 flex items-center justify-center mb-4">
        <TrendingUp className="w-8 h-8 text-[var(--primary)]" />
      </div>
      <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] mb-2">
        Sin movimientos aún
      </h3>
      <p className="text-sm text-[var(--text-muted)] max-w-xs mb-6">
        Añade tu primer ingreso o gasto y empieza a ver tu dinero en orden
      </p>
      {onAdd && (
        <button
          onClick={onAdd}
          className="px-5 py-2.5 rounded-full text-sm font-medium text-white bg-[var(--primary)] active:opacity-80 transition-opacity"
        >
          Añadir movimiento
        </button>
      )}
    </div>
  );
}

export function TransactionListSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="w-9 h-9 rounded-[var(--radius)]" />
          <div className="flex-1 flex flex-col gap-1.5">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}
