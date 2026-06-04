"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Plus, Lock, Trash2, ArrowLeft, Check, Briefcase, User } from "lucide-react";
import { getLucideIcon } from "@/lib/utils/icons";
import { createClient } from "@/lib/supabase/client";
import { useUserStore } from "@/store/user";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { OnboardingData } from "../page";
import type { User as UserType, Vault } from "@/types/database";

const VAULT_COLORS = [
  "#7C3AED", "#2563EB", "#0891B2", "#059669",
  "#D97706", "#DC2626", "#DB2777", "#9333EA",
];

const VAULT_ICONS = [
  "Briefcase", "Building2", "Store", "Laptop",
  "Coffee", "Rocket", "Palette", "Music",
  "Camera", "ShoppingCart", "Globe", "Zap",
];

interface VaultDraft {
  name: string;
  color: string;
  icon: string;
}

interface Props {
  userData: OnboardingData;
  onBack: () => void;
}

export function OnboardingStep3({ userData, onBack }: Props) {
  const router = useRouter();
  const push = useToast((s) => s.push);
  const { setUser, setVaults } = useUserStore();
  const [loading, setLoading] = useState(false);
  const [businessVaults, setBusinessVaults] = useState<VaultDraft[]>([]);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);

  const mode = userData.age >= 18 ? "pro" : "junior";

  function addVault() {
    if (businessVaults.length >= 3) return;
    const newVault: VaultDraft = {
      name: "",
      color: VAULT_COLORS[businessVaults.length % VAULT_COLORS.length],
      icon: VAULT_ICONS[businessVaults.length % VAULT_ICONS.length],
    };
    setBusinessVaults((prev) => [...prev, newVault]);
    setEditingIdx(businessVaults.length);
  }

  function updateVault(idx: number, updates: Partial<VaultDraft>) {
    setBusinessVaults((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, ...updates } : v))
    );
  }

  function removeVault(idx: number) {
    setBusinessVaults((prev) => prev.filter((_, i) => i !== idx));
    if (editingIdx === idx) setEditingIdx(null);
  }

  async function handleCreate() {
    for (const v of businessVaults) {
      if (!v.name.trim()) {
        push("Pon nombre a todos tus bolsillos.", "warning");
        return;
      }
    }

    setLoading(true);
    const supabase = createClient();
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) {
      push("Sesión expirada. Vuelve a entrar.", "error");
      router.push("/auth/login");
      return;
    }

    const { data: rawUserProfile, error: userError } = await supabase
      .from("users")
      .upsert({
        id: authUser.id,
        name: userData.name,
        age: userData.age,
        mode,
      })
      .select()
      .single();

    if (userError || !rawUserProfile) {
      push("Error creando tu perfil. Inténtalo de nuevo.", "error");
      setLoading(false);
      return;
    }
    const userProfile = rawUserProfile as UserType;

    const vaultsToCreate = [
      {
        user_id: authUser.id,
        name: "Personal",
        type: "personal" as const,
        color: "#7C3AED",
        icon: "User",
        is_archived: false,
      },
      ...businessVaults.map((v) => ({
        user_id: authUser.id,
        name: v.name.trim(),
        type: "business" as const,
        color: v.color,
        icon: v.icon,
        is_archived: false,
      })),
    ];

    const { data: rawVaults, error: vaultError } = await supabase
      .from("vaults")
      .insert(vaultsToCreate)
      .select();

    if (vaultError || !rawVaults) {
      push("Error creando los bolsillos. Inténtalo de nuevo.", "error");
      setLoading(false);
      return;
    }

    setUser(userProfile);
    setVaults(rawVaults as Vault[]);
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen flex flex-col px-6 pt-16 pb-8">
      <div className="max-w-sm mx-auto w-full flex flex-col gap-6 flex-1">
        <div>
          <h2 className="font-display text-3xl font-bold text-[var(--text-primary)] mb-2">
            Tus bolsillos
          </h2>
          <p className="text-[var(--text-secondary)] text-sm">
            Cada bolsillo es un espacio de dinero independiente.
          </p>
        </div>

        {/* Bolsillo personal (bloqueado) */}
        <div className="flex items-center gap-3 p-4 rounded-[var(--radius-xl)] bg-[var(--surface)]">
          <div
            className="w-10 h-10 rounded-[var(--radius-lg)] flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: "#7C3AED22" }}
          >
            <User className="w-5 h-5" style={{ color: "#7C3AED" }} />
          </div>
          <div className="flex-1">
            <p className="font-medium text-[var(--text-primary)] text-sm">
              Personal
            </p>
            <p className="text-xs text-[var(--text-muted)]">Tu dinero personal</p>
          </div>
          <Lock className="w-4 h-4 text-[var(--text-muted)]" />
        </div>

        {/* Bolsillos de empresa */}
        <AnimatePresence>
          {businessVaults.map((vault, idx) => {
            const Icon = getLucideIcon(vault.icon, Briefcase);
            const isEditing = editingIdx === idx;

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="overflow-hidden"
              >
                <div className="flex flex-col gap-3 p-4 rounded-[var(--radius-xl)] bg-[var(--surface)]">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        setEditingIdx(isEditing ? null : idx)
                      }
                      className="w-10 h-10 rounded-[var(--radius-lg)] flex items-center justify-center flex-shrink-0 transition-transform active:scale-95"
                      style={{ backgroundColor: vault.color + "22" }}
                    >
                      <Icon className="w-5 h-5" style={{ color: vault.color }} />
                    </button>
                    <input
                      value={vault.name}
                      onChange={(e) =>
                        updateVault(idx, { name: e.target.value })
                      }
                      placeholder="Nombre de la empresa"
                      maxLength={30}
                      className="flex-1 bg-transparent text-[var(--text-primary)] text-sm font-medium outline-none placeholder:text-[var(--text-muted)]"
                    />
                    <button
                      onClick={() => removeVault(idx)}
                      className="text-[var(--text-muted)] hover:text-danger transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <AnimatePresence>
                    {isEditing && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="flex gap-2 mb-3">
                          {VAULT_COLORS.map((c) => (
                            <button
                              key={c}
                              onClick={() => updateVault(idx, { color: c })}
                              className="w-7 h-7 rounded-full transition-transform active:scale-95 relative"
                              style={{ backgroundColor: c }}
                            >
                              {vault.color === c && (
                                <Check className="w-3.5 h-3.5 text-white absolute inset-0 m-auto" />
                              )}
                            </button>
                          ))}
                        </div>

                        <div className="grid grid-cols-6 gap-2">
                          {VAULT_ICONS.map((iconName) => {
                            const IconComp = getLucideIcon(
                              iconName,
                              Briefcase
                            );
                            return (
                              <button
                                key={iconName}
                                onClick={() =>
                                  updateVault(idx, { icon: iconName })
                                }
                                className="w-9 h-9 rounded-[var(--radius)] flex items-center justify-center transition-all active:scale-95"
                                style={{
                                  backgroundColor:
                                    vault.icon === iconName
                                      ? vault.color + "33"
                                      : "var(--surface-2)",
                                }}
                              >
                                <IconComp
                                  className="w-4 h-4"
                                  style={{
                                    color:
                                      vault.icon === iconName
                                        ? vault.color
                                        : "var(--text-muted)",
                                  }}
                                />
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {businessVaults.length < 3 && (
          <button
            onClick={addVault}
            className="flex items-center gap-3 p-4 rounded-[var(--radius-xl)] border border-dashed border-[var(--surface-2)] text-[var(--text-muted)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span className="text-sm">Añadir empresa o proyecto</span>
          </button>
        )}

        <div className="flex gap-3 mt-auto pt-4">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={onBack}
            className="flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Button
            size="lg"
            fullWidth
            loading={loading}
            onClick={handleCreate}
          >
            Crear mi MyVault
          </Button>
        </div>
      </div>
    </div>
  );
}
