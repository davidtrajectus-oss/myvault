/* eslint-disable @typescript-eslint/no-explicit-any */
import type { InsightSeverity, UserMode, Vault, Transaction } from "@/types/database";
import { format, differenceInDays } from "date-fns";

interface InsightCandidate {
  type: string;
  message: string;
  severity: InsightSeverity;
}

export async function evaluateInsights(
  supabase: any,
  userId: string,
  mode: UserMode
): Promise<void> {
  const now = new Date();
  const today = format(now, "yyyy-MM-dd");
  const monthStart = format(
    new Date(now.getFullYear(), now.getMonth(), 1),
    "yyyy-MM-dd"
  );
  const { data: existingInsights } = await supabase
    .from("insights")
    .select("type")
    .eq("user_id", userId)
    .eq("is_read", false);

  const existingTypes = new Set<string>(
    (existingInsights ?? []).map((i: any) => i.type as string)
  );

  const { data: rawVaults } = await supabase
    .from("vaults")
    .select("id, name, type")
    .eq("user_id", userId)
    .eq("is_archived", false);

  const vaults: Pick<Vault, "id" | "name" | "type">[] = rawVaults ?? [];
  if (!vaults.length) return;

  const { data: rawMonthlyTx } = await supabase
    .from("transactions")
    .select("vault_id, type, amount")
    .eq("user_id", userId)
    .gte("date", monthStart)
    .lte("date", today);
  const monthlyTx: Pick<Transaction, "vault_id" | "type" | "amount">[] =
    rawMonthlyTx ?? [];

  const { data: rawLastTx } = await supabase
    .from("transactions")
    .select("date")
    .eq("user_id", userId)
    .order("date", { ascending: false })
    .limit(1);
  const lastTx: Pick<Transaction, "date">[] = rawLastTx ?? [];


  const candidates: InsightCandidate[] = [];

  // ─── REGLA 2: Inactividad ─────────────────────────────────
  if (!existingTypes.has("inactivity") && lastTx[0]?.date) {
    const daysSince = differenceInDays(
      now,
      new Date(lastTx[0].date + "T00:00:00")
    );
    if (daysSince >= 14) {
      candidates.push({
        type: "inactivity",
        message: `Llevas ${daysSince} días sin registrar nada. Sin datos, no hay decisiones.`,
        severity: "info",
      });
    }
  }

  for (const vault of vaults) {
    const txs = monthlyTx.filter((t) => t.vault_id === vault.id);
    const income = txs
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + Number(t.amount), 0);
    const expenses = txs
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + Number(t.amount), 0);

    // ─── REGLA 1: Gastos elevados ─────────────────────────
    const ruleKey1 = `high_expenses_${vault.id}`;
    if (
      vault.type === "business" &&
      income > 0 &&
      !existingTypes.has(ruleKey1)
    ) {
      const ratio = (expenses / income) * 100;
      if (ratio > 40) {
        candidates.push({
          type: ruleKey1,
          message:
            mode === "junior"
              ? `Ojo — estás gastando más de lo que entra en ${vault.name}. Toca revisar.`
              : `${vault.name} tiene un ratio gasto/ingreso del ${ratio.toFixed(0)}%. El límite saludable es 40%.`,
          severity: "warning",
        });
      }
    }

    // ─── REGLA 3: Balance negativo persistente ────────────
    const ruleKey3 = `negative_balance_${vault.id}`;
    if (!existingTypes.has(ruleKey3)) {
      const { data: rawAllVaultTx } = await supabase
        .from("transactions")
        .select("type, amount, date")
        .eq("vault_id", vault.id)
        .order("date");

      const allVaultTx: Pick<Transaction, "type" | "amount" | "date">[] =
        rawAllVaultTx ?? [];

      let allTimeBalance = 0;
      let negativeSince: string | null = null;

      for (const t of allVaultTx) {
        allTimeBalance +=
          t.type === "income" ? Number(t.amount) : -Number(t.amount);
        if (allTimeBalance < 0 && !negativeSince) {
          negativeSince = t.date;
        } else if (allTimeBalance >= 0) {
          negativeSince = null;
        }
      }

      if (negativeSince) {
        const dayNegative = differenceInDays(
          now,
          new Date(negativeSince + "T00:00:00")
        );
        if (dayNegative >= 30) {
          candidates.push({
            type: ruleKey3,
            message:
              mode === "junior"
                ? `${vault.name} lleva un mes en negativo. ¿Qué está pasando ahí?`
                : `Alerta: ${vault.name} acumula ${dayNegative} días con balance negativo.`,
            severity: "alert",
          });
        }
      }
    }

    // ─── REGLA 5: Mes sin ingresos (empresa) ──────────────
    const ruleKey5 = `no_income_${vault.id}`;
    if (
      vault.type === "business" &&
      income === 0 &&
      !existingTypes.has(ruleKey5)
    ) {
      candidates.push({
        type: ruleKey5,
        message: `${vault.name} no ha generado ingresos este mes.`,
        severity: "warning",
      });
    }
  }

  // ─── REGLA 4: Concentración de ingresos ──────────────────
  const ruleKey4 = "income_concentration";
  if (!existingTypes.has(ruleKey4)) {
    const totalIncome = monthlyTx
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + Number(t.amount), 0);

    if (totalIncome > 0) {
      for (const vault of vaults) {
        const vaultIncome = monthlyTx
          .filter((t) => t.vault_id === vault.id && t.type === "income")
          .reduce((s, t) => s + Number(t.amount), 0);
        const pct = (vaultIncome / totalIncome) * 100;
        if (pct > 80) {
          candidates.push({
            type: ruleKey4,
            message: `El ${pct.toFixed(0)}% de tus ingresos vienen de ${vault.name}. Concentración alta — riesgo si ese flujo falla.`,
            severity: "info",
          });
          break;
        }
      }
    }
  }

  const slots = Math.max(0, 3 - existingTypes.size);
  const toInsert = candidates.slice(0, slots);

  if (toInsert.length > 0) {
    await supabase.from("insights").insert(
      toInsert.map((c) => ({
        user_id: userId,
        type: c.type,
        message: c.message,
        severity: c.severity,
        is_read: false,
      }))
    );
  }
}
