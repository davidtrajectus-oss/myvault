"use client";

import {
  AreaChart,
  Area,
  XAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { subDays, format } from "date-fns";
import { es } from "date-fns/locale";
import { formatCurrency } from "@/lib/utils/format";

interface Props {
  transactions: { type: string; amount: number; date: string }[];
  color: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[var(--surface-2)] rounded-[var(--radius)] px-3 py-2 text-xs shadow-card">
      <p className="text-[var(--text-muted)] mb-0.5">{label}</p>
      <p className="text-[var(--text-primary)] font-medium">
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
}

export function BalanceChart({ transactions, color }: Props) {
  // Build cumulative balance over last 30 days
  const sortedByDate = [...transactions].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const dailyMap: Record<string, number> = {};

  for (const t of sortedByDate) {
    dailyMap[t.date] =
      (dailyMap[t.date] ?? 0) +
      (t.type === "income" ? t.amount : -t.amount);
  }

  // Rebuild as cumulative
  const data: { label: string; balance: number }[] = [];
  let cum = 0;
  for (let i = 29; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const dateStr = format(date, "yyyy-MM-dd");
    const label = format(date, "d MMM", { locale: es });

    const dayTxs = transactions.filter((t) => t.date === dateStr);
    for (const t of dayTxs) {
      cum += t.type === "income" ? t.amount : -t.amount;
    }
    // Show only every 5th label to avoid clutter
    data.push({ label: i % 5 === 0 ? label : "", balance: cum });
  }

  const hasData = data.some((d) => d.balance !== 0);

  if (!hasData) {
    return (
      <div className="h-32 flex items-center justify-center text-[var(--text-muted)] text-sm">
        Sin movimientos en los últimos 30 días
      </div>
    );
  }

  const gradientId = `grad-${color.replace("#", "")}`;

  return (
    <ResponsiveContainer width="100%" height={120}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 10 }}
          interval={0}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="balance"
          stroke={color}
          strokeWidth={2}
          fill={`url(#${gradientId})`}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
