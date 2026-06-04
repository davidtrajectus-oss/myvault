"use client";

import {
  BarChart,
  Bar,
  XAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { subDays, format } from "date-fns";
import { es } from "date-fns/locale";
import { formatCurrency } from "@/lib/utils/format";

interface WeekTransaction {
  type: string;
  amount: number;
  date: string;
}

interface Props {
  transactions: WeekTransaction[];
}

interface DayData {
  label: string;
  income: number;
  expense: number;
}

function buildWeekData(transactions: WeekTransaction[]): DayData[] {
  const days: DayData[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const dateStr = format(date, "yyyy-MM-dd");
    const label = format(date, "EEE", { locale: es });

    const dayTxs = transactions.filter((t) => t.date === dateStr);
    const income = dayTxs
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const expense = dayTxs
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);

    days.push({ label: label.charAt(0).toUpperCase() + label.slice(1), income, expense });
  }
  return days;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[var(--surface-2)] rounded-[var(--radius)] px-3 py-2 text-xs shadow-card">
      <p className="text-[var(--text-secondary)] mb-1 font-medium">{label}</p>
      {payload.map((p: { name: string; value: number; color: string }) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name === "income" ? "+" : "-"}
          {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
}

export function WeekChart({ transactions }: Props) {
  const data = buildWeekData(transactions);
  const hasData = data.some((d) => d.income > 0 || d.expense > 0);

  if (!hasData) {
    return (
      <div className="h-32 flex items-center justify-center text-[var(--text-muted)] text-sm">
        Sin movimientos esta semana
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={120}>
      <BarChart data={data} barCategoryGap="30%" barGap={2}>
        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11 }}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "transparent" }} />
        <Bar dataKey="income" name="income" radius={[4, 4, 0, 0]} fill="#22C55E" />
        <Bar dataKey="expense" name="expense" radius={[4, 4, 0, 0]} fill="#EF4444" />
      </BarChart>
    </ResponsiveContainer>
  );
}
