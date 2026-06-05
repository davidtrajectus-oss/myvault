"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, TrendingUp, TrendingDown, Plus } from "lucide-react";
import { getLucideIcon } from "@/lib/utils/icons";
import { Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/utils/format";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { BalanceChart } from "@/components/vault/BalanceChart";
import { TransactionList } from "@/components/transactions/TransactionList";
import { QuickEntryModal } from "@/components/transactions/QuickEntryModal";
import type { Vault, Transaction } from "@/types/database";
import type { VaultWithBalance } from "@/types";

interface Props {
  vault: Vault;
  transactions: Transaction[];
  balance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  last30Transactions: { type: string; amount: number; date: string }[];
  currentPeriod: string;
}

const PERIODS = [
  { key: "week", label: "7 días" },
  { key: "month", label: "Este mes" },
  { key: "3months", label: "3 meses" },
];

export function VaultDashboardClient({
  vault,
  transactions: initialTx,
  balance,
  monthlyIncome,
  monthlyExpenses,
  last30Transactions,
  currentPeriod,
}: Props) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">(
    "all"
  );

  const Icon = getLucideIcon(vault.icon, Wallet);

  const filteredTx = initialTx.filter(
    (t) => filterType === "all" || t.type === filterType
  );

  const vaultForModal: VaultWithBalance = {
    ...vault,
    balance,
    monthly_income: monthlyIncome,
    monthly_expenses: monthlyExpenses,
    monthly_change_percent: 0,
  };

  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <div
          className="px-4 pt-12 pb-6"
          style={{
            background: `linear-gradient(180deg, ${vault.color}18 0%, transparent 100%)`,
          }}
        >
          <button
            onClick={() => router.back()}
            className="mb-2 -ml-3 p-3 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors rounded-[var(--radius-lg)] active:bg-[var(--surface-2)]"
            aria-label="Volver"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div
              className="w-12 h-12 rounded-[var(--radius-xl)] flex items-center justify-center"
              style={{ backgroundColor: vault.color + "22" }}
            >
              <Icon className="w-6 h-6" style={{ color: vault.color }} />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
                {vault.name}
              </h1>
              <p className="text-xs text-[var(--text-muted)] capitalize">
                {vault.type === "personal" ? "Personal" : "Empresa"}
              </p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1">
              Balance
            </p>
            <div className="flex items-end gap-2 mb-4">
              <span className="font-display text-4xl font-bold text-[var(--text-primary)]">
                <AnimatedNumber value={balance} format={formatCurrency} />
              </span>
              {balance >= 0 ? (
                <TrendingUp className="w-5 h-5 text-success mb-1" />
              ) : (
                <TrendingDown className="w-5 h-5 text-danger mb-1" />
              )}
            </div>

            <div className="flex gap-4">
              <div className="px-3 py-2 rounded-[var(--radius-lg)] bg-success/10">
                <p className="text-xs text-[var(--text-muted)]">Ingresos</p>
                <p className="text-sm font-semibold text-success">
                  +{formatCurrency(monthlyIncome)}
                </p>
              </div>
              <div className="px-3 py-2 rounded-[var(--radius-lg)] bg-danger/10">
                <p className="text-xs text-[var(--text-muted)]">Gastos</p>
                <p className="text-sm font-semibold text-danger">
                  -{formatCurrency(monthlyExpenses)}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="px-4 max-w-lg mx-auto w-full pb-4">
          {/* Gráfico 30 días */}
          <div className="mb-6 p-4 rounded-[var(--radius-xl)] bg-[var(--surface)]">
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-3">
              Últimos 30 días
            </h2>
            <BalanceChart
              transactions={last30Transactions}
              color={vault.color}
            />
          </div>

          {/* Filtros de periodo */}
          <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar pb-1">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                onClick={() =>
                  router.push(
                    `/dashboard/vault/${vault.id}?period=${p.key}`
                  )
                }
                className="px-3 py-1.5 rounded-full text-xs font-medium flex-shrink-0 transition-all"
                style={{
                  backgroundColor:
                    currentPeriod === p.key
                      ? vault.color + "22"
                      : "var(--surface)",
                  color:
                    currentPeriod === p.key
                      ? vault.color
                      : "var(--text-muted)",
                  border: `1px solid ${
                    currentPeriod === p.key
                      ? vault.color + "44"
                      : "var(--surface-2)"
                  }`,
                }}
              >
                {p.label}
              </button>
            ))}

            <div className="flex-1" />

            <div className="flex gap-1 ml-auto">
              {(["all", "income", "expense"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilterType(f)}
                  className="px-2 py-1.5 rounded-full text-xs transition-all"
                  style={{
                    backgroundColor:
                      filterType === f ? "var(--primary)" : "var(--surface)",
                    color: filterType === f ? "white" : "var(--text-muted)",
                  }}
                >
                  {f === "all" ? "Todo" : f === "income" ? "+" : "-"}
                </button>
              ))}
            </div>
          </div>

          <TransactionList
            transactions={filteredTx}
            vaultColor={vault.color}
            onAdd={() => setShowModal(true)}
          />
        </div>
      </div>

      {/* FAB */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        onClick={() => setShowModal(true)}
        className="fixed bottom-20 right-4 z-30 w-14 h-14 rounded-full flex items-center justify-center shadow-glow active:scale-95 transition-transform"
        style={{ backgroundColor: vault.color }}
      >
        <Plus className="w-6 h-6 text-white" />
      </motion.button>

      {showModal && (
        <QuickEntryModal
          vaults={[vaultForModal]}
          onClose={() => setShowModal(false)}
          onSuccess={() => router.refresh()}
        />
      )}
    </div>
  );
}
