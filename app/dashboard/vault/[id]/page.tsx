import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VaultDashboardClient } from "./VaultDashboardClient";
import { format, subDays, startOfMonth, endOfMonth } from "date-fns";
import { DEMO_VAULT, DEMO_TRANSACTIONS, DEMO_LAST30_TX } from "@/lib/demo";
import type { Vault, Transaction } from "@/types/database";

interface Props {
  params: { id: string };
  searchParams: { period?: string };
}

export default async function VaultPage({ params, searchParams }: Props) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    const monthlyIncome = DEMO_TRANSACTIONS.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
    const monthlyExpenses = DEMO_TRANSACTIONS.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
    const balance = monthlyIncome - monthlyExpenses;
    return (
      <VaultDashboardClient
        vault={DEMO_VAULT}
        transactions={DEMO_TRANSACTIONS}
        balance={balance}
        monthlyIncome={monthlyIncome}
        monthlyExpenses={monthlyExpenses}
        last30Transactions={DEMO_LAST30_TX}
        currentPeriod={searchParams.period ?? "month"}
      />
    );
  }

  const { data: rawVault } = await supabase
    .from("vaults")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (!rawVault) notFound();
  const vault = rawVault as Vault;

  const period = searchParams.period ?? "month";
  const now = new Date();
  let dateFrom: string;

  if (period === "week") {
    dateFrom = format(subDays(now, 6), "yyyy-MM-dd");
  } else if (period === "3months") {
    dateFrom = format(subDays(now, 89), "yyyy-MM-dd");
  } else {
    dateFrom = format(startOfMonth(now), "yyyy-MM-dd");
  }

  const dateTo = format(now, "yyyy-MM-dd");
  const monthStart = format(startOfMonth(now), "yyyy-MM-dd");
  const monthEnd = format(endOfMonth(now), "yyyy-MM-dd");

  const [txResult, allTxResult, monthResult, last30Result] = await Promise.all([
    supabase
      .from("transactions")
      .select("*")
      .eq("vault_id", params.id)
      .eq("user_id", user.id)
      .gte("date", dateFrom)
      .lte("date", dateTo)
      .order("date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("transactions")
      .select("*")
      .eq("vault_id", params.id)
      .eq("user_id", user.id),
    supabase
      .from("transactions")
      .select("*")
      .eq("vault_id", params.id)
      .eq("user_id", user.id)
      .gte("date", monthStart)
      .lte("date", monthEnd),
    supabase
      .from("transactions")
      .select("*")
      .eq("vault_id", params.id)
      .eq("user_id", user.id)
      .gte("date", format(subDays(now, 29), "yyyy-MM-dd"))
      .lte("date", dateTo)
      .order("date"),
  ]);

  const allTx = (allTxResult.data ?? []) as Transaction[];
  const monthTx = (monthResult.data ?? []) as Transaction[];
  const last30Tx = (last30Result.data ?? []) as Transaction[];

  const balance = allTx.reduce(
    (s, t) => s + (t.type === "income" ? Number(t.amount) : -Number(t.amount)),
    0
  );
  const monthlyIncome = monthTx
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + Number(t.amount), 0);
  const monthlyExpenses = monthTx
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + Number(t.amount), 0);

  const last30Summary = last30Tx.map((t) => ({
    type: t.type,
    amount: Number(t.amount),
    date: t.date,
  }));

  return (
    <VaultDashboardClient
      vault={vault}
      transactions={(txResult.data ?? []) as Transaction[]}
      balance={balance}
      monthlyIncome={monthlyIncome}
      monthlyExpenses={monthlyExpenses}
      last30Transactions={last30Summary}
      currentPeriod={period}
    />
  );
}
