"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Wallet, TrendingUp, TrendingDown } from "lucide-react";
import { getLucideIcon } from "@/lib/utils/icons";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import type { VaultWithBalance } from "@/types";

interface Props {
  vault: VaultWithBalance;
  index: number;
}

export function VaultCard({ vault, index }: Props) {
  const Icon = getLucideIcon(vault.icon, Wallet);

  const netChange = vault.monthly_income - vault.monthly_expenses;
  const changePercent =
    vault.monthly_income > 0
      ? (netChange / vault.monthly_income) * 100
      : 0;
  const isPositive = netChange >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06 }}
    >
      <Link href={`/dashboard/vault/${vault.id}`}>
        <div
          className="w-44 flex-shrink-0 rounded-[var(--radius-2xl)] p-4 transition-transform active:scale-[0.97]"
          style={{
            backgroundColor: vault.color + "18",
            border: `1px solid ${vault.color}33`,
            boxShadow: `0 4px 20px ${vault.color}18`,
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <div
              className="w-9 h-9 rounded-[var(--radius-lg)] flex items-center justify-center"
              style={{ backgroundColor: vault.color + "22" }}
            >
              <Icon className="w-5 h-5" style={{ color: vault.color }} />
            </div>
            <div
              className={`flex items-center gap-0.5 text-xs font-medium ${
                isPositive ? "text-success" : "text-danger"
              }`}
            >
              {isPositive ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              {formatPercent(changePercent)}
            </div>
          </div>

          <p className="text-xs text-[var(--text-muted)] mb-1 truncate">
            {vault.name}
          </p>
          <p
            className="font-display text-xl font-bold"
            style={{
              color:
                vault.balance >= 0 ? "var(--text-primary)" : "#EF4444",
            }}
          >
            {formatCurrency(vault.balance)}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
