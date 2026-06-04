import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { getLucideIcon } from "@/lib/utils/icons";
import { Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/utils/format";
import type { Vault, Transaction } from "@/types/database";

export default async function VaultsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const [{ data: rawVaults }, { data: rawTx }] = await Promise.all([
    supabase
      .from("vaults")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_archived", false)
      .order("created_at"),
    supabase.from("transactions").select("*").eq("user_id", user.id),
  ]);

  const vaults = (rawVaults ?? []) as Vault[];
  const allTx = (rawTx ?? []) as Transaction[];

  const balanceMap: Record<string, number> = {};
  for (const t of allTx) {
    balanceMap[t.vault_id] =
      (balanceMap[t.vault_id] ?? 0) +
      (t.type === "income" ? Number(t.amount) : -Number(t.amount));
  }

  return (
    <div className="px-4 pt-12 pb-4 max-w-lg mx-auto">
      <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] mb-6">
        Bolsillos
      </h1>

      <div className="flex flex-col gap-3">
        {vaults.map((vault) => {
          const Icon = getLucideIcon(vault.icon, Wallet);
          const balance = balanceMap[vault.id] ?? 0;

          return (
            <Link key={vault.id} href={`/dashboard/vault/${vault.id}`}>
              <div className="flex items-center gap-4 p-4 rounded-[var(--radius-xl)] bg-[var(--surface)] active:scale-[0.98] transition-transform">
                <div
                  className="w-12 h-12 rounded-[var(--radius-xl)] flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: vault.color + "22" }}
                >
                  <Icon className="w-6 h-6" style={{ color: vault.color }} />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-[var(--text-primary)]">
                    {vault.name}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] capitalize">
                    {vault.type === "personal" ? "Personal" : "Empresa"}
                  </p>
                </div>
                <p
                  className="font-display text-lg font-bold"
                  style={{
                    color:
                      balance >= 0 ? "var(--text-primary)" : "#EF4444",
                  }}
                >
                  {formatCurrency(balance)}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {vaults.length === 0 && (
        <div className="text-center py-16 text-[var(--text-muted)] text-sm">
          Sin bolsillos creados
        </div>
      )}
    </div>
  );
}
