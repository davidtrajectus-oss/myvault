"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Wallet } from "lucide-react";
import { getLucideIcon } from "@/lib/utils/icons";
import { createClient } from "@/lib/supabase/client";
import { useUserStore } from "@/store/user";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils/format";
import { format } from "date-fns";
import type { VaultWithBalance } from "@/types";
import type { TransactionType } from "@/types/database";

const DEFAULT_CATEGORIES = [
  { name: "Comida", icon: "UtensilsCrossed", color: "#F59E0B" },
  { name: "Transporte", icon: "Car", color: "#3B82F6" },
  { name: "Ocio", icon: "Gamepad2", color: "#8B5CF6" },
  { name: "Salud", icon: "Heart", color: "#EF4444" },
  { name: "Ropa", icon: "ShoppingBag", color: "#EC4899" },
  { name: "Suscripciones", icon: "CreditCard", color: "#6366F1" },
  { name: "Ingresos", icon: "TrendingUp", color: "#22C55E" },
  { name: "Nómina", icon: "Briefcase", color: "#14B8A6" },
  { name: "Clientes", icon: "Users", color: "#F97316" },
  { name: "Inversión", icon: "BarChart2", color: "#A78BFA" },
  { name: "Impuestos", icon: "FileText", color: "#64748B" },
  { name: "Otros", icon: "MoreHorizontal", color: "#94A3B8" },
];

interface Props {
  vaults: VaultWithBalance[];
  onClose: () => void;
  onSuccess?: () => void;
}

export function QuickEntryModal({ vaults, onClose, onSuccess }: Props) {
  const push = useToast((s) => s.push);
  const user = useUserStore((s) => s.user);

  const [type, setType] = useState<TransactionType>("expense");
  const [rawAmount, setRawAmount] = useState("");
  const [selectedVaultId, setSelectedVaultId] = useState(vaults[0]?.id ?? "");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const amountRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => amountRef.current?.focus(), 100);
    return () => clearTimeout(t);
  }, []);

  function handleAmountChange(e: React.ChangeEvent<HTMLInputElement>) {
    const digits = e.target.value.replace(/\D/g, "");
    setRawAmount(digits);
  }

  const numericAmount = rawAmount ? parseInt(rawAmount, 10) / 100 : 0;

  async function handleSave() {
    if (!numericAmount || numericAmount <= 0) {
      push("Introduce un monto válido.", "warning");
      return;
    }
    if (!selectedVaultId) {
      push("Selecciona un bolsillo.", "warning");
      return;
    }
    if (!selectedCategory) {
      push("Selecciona una categoría.", "warning");
      return;
    }
    if (!user) return;

    setLoading(true);
    const supabase = createClient();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from("transactions") as any).insert({
      vault_id: selectedVaultId,
      user_id: user.id,
      type,
      amount: numericAmount,
      category: selectedCategory,
      description: description.trim() || null,
      date: format(new Date(), "yyyy-MM-dd"),
    });

    setLoading(false);

    if (error) {
      push("Error al guardar. Inténtalo de nuevo.", "error");
      return;
    }

    push(
      `${type === "income" ? "Ingreso" : "Gasto"} de ${formatCurrency(numericAmount)} guardado.`,
      "success"
    );
    onSuccess?.();
    onClose();
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="relative w-full max-w-lg mx-auto bg-[var(--surface)] rounded-t-[var(--radius-2xl)] px-5 pt-4 pb-8 safe-bottom"
        >
          <div className="w-10 h-1 rounded-full bg-[var(--surface-2)] mx-auto mb-5" />

          <button
            onClick={onClose}
            className="absolute top-4 right-5 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col gap-5">
            {/* Tipo */}
            <div className="flex rounded-[var(--radius-lg)] overflow-hidden bg-[var(--surface-2)]">
              {(["expense", "income"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className="flex-1 py-3 text-sm font-semibold transition-all"
                  style={{
                    backgroundColor:
                      type === t
                        ? t === "income"
                          ? "#22C55E"
                          : "#EF4444"
                        : "transparent",
                    color: type === t ? "white" : "var(--text-muted)",
                  }}
                >
                  {t === "income" ? "Ingreso" : "Gasto"}
                </button>
              ))}
            </div>

            {/* Cantidad */}
            <div className="text-center">
              <input
                ref={amountRef}
                type="tel"
                inputMode="numeric"
                value={rawAmount}
                onChange={handleAmountChange}
                placeholder="000"
                className="w-full text-center bg-transparent font-display text-5xl font-bold text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                style={{ caretColor: "var(--primary)" }}
              />
              {rawAmount && (
                <p className="text-sm text-[var(--text-muted)] mt-1">
                  {formatCurrency(numericAmount)}
                </p>
              )}
            </div>

            {/* Bolsillo */}
            <div>
              <p className="text-xs text-[var(--text-muted)] mb-2 uppercase tracking-wider">
                Bolsillo
              </p>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {vaults.map((vault) => {
                  const Icon = getLucideIcon(vault.icon, Wallet);
                  const isSelected = selectedVaultId === vault.id;
                  return (
                    <button
                      key={vault.id}
                      onClick={() => setSelectedVaultId(vault.id)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium flex-shrink-0 transition-all"
                      style={{
                        backgroundColor: isSelected
                          ? vault.color + "33"
                          : "var(--surface-2)",
                        color: isSelected ? vault.color : "var(--text-muted)",
                        border: `1px solid ${
                          isSelected ? vault.color + "66" : "transparent"
                        }`,
                      }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {vault.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Categoría */}
            <div>
              <p className="text-xs text-[var(--text-muted)] mb-2 uppercase tracking-wider">
                Categoría
              </p>
              <div className="grid grid-cols-6 gap-2">
                {DEFAULT_CATEGORIES.map((cat) => {
                  const Icon = getLucideIcon(cat.icon, Wallet);
                  const isSelected = selectedCategory === cat.name;
                  return (
                    <button
                      key={cat.name}
                      onClick={() => setSelectedCategory(cat.name)}
                      title={cat.name}
                      className="flex flex-col items-center gap-1 p-2 rounded-[var(--radius)] transition-all active:scale-95"
                      style={{
                        backgroundColor: isSelected
                          ? cat.color + "22"
                          : "var(--surface-2)",
                      }}
                    >
                      <Icon
                        className="w-5 h-5"
                        style={{
                          color: isSelected ? cat.color : "var(--text-muted)",
                        }}
                      />
                      <span
                        className="text-[9px] leading-none text-center truncate w-full"
                        style={{
                          color: isSelected ? cat.color : "var(--text-muted)",
                        }}
                      >
                        {cat.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Descripción */}
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripción (opcional)"
              maxLength={200}
              className="w-full px-4 py-3 rounded-[var(--radius-lg)] bg-[var(--surface-2)] text-[var(--text-primary)] text-sm outline-none placeholder:text-[var(--text-muted)] focus:ring-1 focus:ring-[var(--primary)]"
            />

            {/* Guardar */}
            <Button
              onClick={handleSave}
              loading={loading}
              fullWidth
              size="lg"
              style={{
                backgroundColor:
                  type === "income" ? "#22C55E" : "#EF4444",
                boxShadow: `0 0 20px ${
                  type === "income" ? "#22C55E" : "#EF4444"
                }33`,
              }}
            >
              <Check className="w-5 h-5" />
              Guardar {type === "income" ? "ingreso" : "gasto"}
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
