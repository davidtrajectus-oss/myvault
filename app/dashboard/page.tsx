import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardClient } from "./DashboardClient";
import { evaluateInsights } from "@/lib/insights/evaluator";
import { startOfMonth, endOfMonth, subDays, format } from "date-fns";
import { DEMO_PROFILE, DEMO_VAULTS, DEMO_WEEK_TX } from "@/lib/demo";
import type { Transaction, User, Insight, Vault } from "@/types/database";
import type { VaultWithBalance } from "@/types";

function getDateRange() {
  const now = new Date();
  return {
    monthStart: format(startOfMonth(now), "yyyy-MM-dd"),
    monthEnd: format(endOfMonth(now), "yyyy-MM-dd"),
    week7Start: format(subDays(now, 6), "yyyy-MM-dd"),
  };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <DashboardClient
        profile={DEMO_PROFILE}
        vaults={DEMO_VAULTS}
        totalBalance={DEMO_VAULTS.reduce((s, v) => s + v.balance, 0)}
        monthlyIncome={DEMO_VAULTS.reduce((s, v) => s + v.monthly_income, 0)}
        monthlyExpenses={DEMO_VAULTS.reduce((s, v) => s + v.monthly_expenses, 0)}
        weekTransactions={DEMO_WEEK_TX}
        insights={[]}
      />
    );
  }

  const { monthStart, monthEnd, week7Start } = getDateRange();

  const { data: profileEarly } = await supabase
    .from("users")
    .select("mode")
    .eq("id", user.id)
    .single();

  if (profileEarly) {
    evaluateInsights(supabase, user.id, profileEarly.mode).catch(() => {});
  }

  const [profileResult, vaultsResult, monthTransResult, weekTransResult, insightsResult, allTransResult] =
    await Promise.all([
      supabase.from("users").select("*").eq("id", user.id).single(),
      supabase
        .from("vaults")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_archived", false)
        .order("created_at"),
      supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id)
        .gte("date", monthStart)
        .lte("date", monthEnd),
      supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id)
        .gte("date", week7Start)
        .order("date"),
      supabase
        .from("insights")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_read", false)
        .order("created_at", { ascending: false })
        .limit(3),
      supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id),
    ]);

  if (!profileResult.data) redirect("/onboarding");

  const profile = profileResult.data as User;
  const vaults = (vaultsResult.data ?? []) as Vault[];
  const monthTransactions = (monthTransResult.data ?? []) as Transaction[];
  const weekTransactions = (weekTransResult.data ?? []) as Transaction[];
  const insights = (insightsResult.data ?? []) as Insight[];
  const allTransactions = (allTransResult.data ?? []) as Transaction[];

  const balanceByVault: Record<string, number> = {};
  const monthIncomeByVault: Record<string, number> = {};
  const monthExpenseByVault: Record<string, number> = {};

  for (const t of allTransactions) {
    balanceByVault[t.vault_id] =
      (balanceByVault[t.vault_id] ?? 0) +
      (t.type === "income" ? Number(t.amount) : -Number(t.amount));
  }

  for (const t of monthTransactions) {
    if (t.type === "income") {
      monthIncomeByVault[t.vault_id] =
        (monthIncomeByVault[t.vault_id] ?? 0) + Number(t.amount);
    } else {
      monthExpenseByVault[t.vault_id] =
        (monthExpenseByVault[t.vault_id] ?? 0) + Number(t.amount);
    }
  }

  const vaultsWithBalance: VaultWithBalance[] = vaults.map((v) => ({
    ...v,
    balance: balanceByVault[v.id] ?? 0,
    monthly_income: monthIncomeByVault[v.id] ?? 0,
    monthly_expenses: monthExpenseByVault[v.id] ?? 0,
    monthly_change_percent: 0,
  }));

  const totalBalance = vaultsWithBalance.reduce((s, v) => s + v.balance, 0);
  const totalMonthlyIncome = vaultsWithBalance.reduce(
    (s, v) => s + v.monthly_income,
    0
  );
  const totalMonthlyExpenses = vaultsWithBalance.reduce(
    (s, v) => s + v.monthly_expenses,
    0
  );

  const weekTxSummary = weekTransactions.map((t) => ({
    type: t.type,
    amount: Number(t.amount),
    date: t.date,
  }));

  return (
    <DashboardClient
      profile={profile}
      vaults={vaultsWithBalance}
      totalBalance={totalBalance}
      monthlyIncome={totalMonthlyIncome}
      monthlyExpenses={totalMonthlyExpenses}
      weekTransactions={weekTxSummary}
      insights={insights}
    />
  );
}
