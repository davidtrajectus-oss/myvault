"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, TrendingUp, TrendingDown } from "lucide-react";
import { VaultCard } from "@/components/vault/VaultCard";
import { WeekChart } from "@/components/vault/WeekChart";
import { InsightBanner } from "@/components/insights/InsightBanner";
import { QuickEntryModal } from "@/components/transactions/QuickEntryModal";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { formatCurrency } from "@/lib/utils/format";
import { useUserStore } from "@/store/user";
import type { User, Insight } from "@/types/database";
import type { VaultWithBalance } from "@/types";

interface Props {
  profile: User;
  vaults: VaultWithBalance[];
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  weekTransactions: { type: string; amount: number; date: string }[];
  insights: Insight[];
}

export function DashboardClient({
  profile,
  vaults,
  totalBalance,
  monthlyIncome,
  monthlyExpenses,
  weekTransactions,
  insights: initialInsights,
}: Props) {
  const { setUser, setVaults } = useUserStore();
  const [showModal, setShowModal] = useState(false);
  const [insights, setInsights] = useState(initialInsights);

  useEffect(() => {
    setUser(profile);
    setVaults(vaults);
  }, [profile, vaults, setUser, setVaults]);

  const greeting = getGreeting();

  function dismissInsight(id: string) {
    setInsights((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 overflow-y-auto px-4 pt-12 pb-4 max-w-lg mx-auto w-full">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <p className="text-[var(--text-muted)] text-sm mb-1">{greeting}</p>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {profile.name}
          </h1>
        </motion.div>

        {/* Balance total */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-8 p-6 rounded-[var(--radius-2xl)] bg-[var(--surface)] shadow-card"
        >
          <p className="text-[var(--text-muted)] text-xs uppercase tracking-wider mb-2">
            Balance total
          </p>
          <div className="flex items-end gap-2">
            <span className="font-display text-4xl font-bold text-[var(--text-primary)]">
              <AnimatedNumber value={totalBalance} format={formatCurrency} />
            </span>
            {totalBalance >= 0 ? (
              <TrendingUp className="w-5 h-5 text-success mb-1" />
            ) : (
              <TrendingDown className="w-5 h-5 text-danger mb-1" />
            )}
          </div>
          <div className="flex gap-4 mt-4">
            <div>
              <p className="text-xs text-[var(--text-muted)] mb-0.5">Este mes</p>
              <p className="text-sm font-medium text-success">
                +{formatCurrency(monthlyIncome)}
              </p>
            </div>
            <div className="w-px bg-[var(--surface-2)]" />
            <div>
              <p className="text-xs text-[var(--text-muted)] mb-0.5">Gastos</p>
              <p className="text-sm font-medium text-danger">
                -{formatCurrency(monthlyExpenses)}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Bolsillos */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-8"
        >
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)] mb-3">
            Bolsillos
          </h2>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {vaults.map((vault, i) => (
              <VaultCard key={vault.id} vault={vault} index={i} />
            ))}
          </div>
        </motion.section>

        {/* Gráfico semanal */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8 p-4 rounded-[var(--radius-xl)] bg-[var(--surface)]"
        >
          <h2 className="font-display text-base font-semibold text-[var(--text-primary)] mb-4">
            Últimos 7 días
          </h2>
          <WeekChart transactions={weekTransactions} />
        </motion.section>

        {/* Insights */}
        {insights.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="flex flex-col gap-3 mb-4"
          >
            {insights.slice(0, 2).map((insight) => (
              <InsightBanner
                key={insight.id}
                insight={insight}
                onDismiss={dismissInsight}
              />
            ))}
          </motion.section>
        )}
      </div>

      {/* FAB */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.3 }}
        onClick={() => setShowModal(true)}
        className="fixed bottom-20 right-4 z-30 w-14 h-14 rounded-full bg-[var(--primary)] flex items-center justify-center shadow-glow active:scale-95 transition-transform"
      >
        <Plus className="w-6 h-6 text-white" />
      </motion.button>

      {showModal && (
        <QuickEntryModal
          vaults={vaults}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 6) return "Buenas noches";
  if (h < 13) return "Buenos días";
  if (h < 20) return "Buenas tardes";
  return "Buenas noches";
}
