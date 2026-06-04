import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TransactionList } from "@/components/transactions/TransactionList";

export default async function TransactionsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: transactions } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="px-4 pt-12 pb-4 max-w-lg mx-auto">
      <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] mb-6">
        Movimientos
      </h1>
      <TransactionList transactions={transactions ?? []} />
    </div>
  );
}
