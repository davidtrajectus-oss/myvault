import type { User, Vault, Transaction } from "@/types/database";
import type { VaultWithBalance } from "@/types";

export const DEMO_PROFILE: User = {
  id: "demo",
  name: "David",
  age: 18,
  mode: "junior",
  created_at: new Date().toISOString(),
};

export const DEMO_VAULTS: VaultWithBalance[] = [
  {
    id: "demo-personal",
    user_id: "demo",
    name: "Personal",
    type: "personal",
    color: "#7C3AED",
    icon: "Wallet",
    is_archived: false,
    created_at: new Date().toISOString(),
    balance: 1240.5,
    monthly_income: 800,
    monthly_expenses: 320,
    monthly_change_percent: 12,
  },
  {
    id: "demo-negocio",
    user_id: "demo",
    name: "Negocio",
    type: "business",
    color: "#F97316",
    icon: "Briefcase",
    is_archived: false,
    created_at: new Date().toISOString(),
    balance: 3800,
    monthly_income: 2500,
    monthly_expenses: 900,
    monthly_change_percent: 8,
  },
];

export const DEMO_VAULT: Vault = {
  id: "demo-personal",
  user_id: "demo",
  name: "Personal",
  type: "personal",
  color: "#7C3AED",
  icon: "Wallet",
  is_archived: false,
  created_at: new Date().toISOString(),
};

const today = new Date();
const fmt = (d: Date) => d.toISOString().slice(0, 10);
const daysAgo = (n: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return fmt(d);
};

export const DEMO_TRANSACTIONS: Transaction[] = [
  {
    id: "t1",
    vault_id: "demo-personal",
    user_id: "demo",
    type: "income",
    amount: 800,
    category: "Nómina",
    description: "Salario junio",
    date: daysAgo(1),
    created_at: new Date().toISOString(),
  },
  {
    id: "t2",
    vault_id: "demo-personal",
    user_id: "demo",
    type: "expense",
    amount: 45.5,
    category: "Comida",
    description: "Supermercado",
    date: daysAgo(1),
    created_at: new Date().toISOString(),
  },
  {
    id: "t3",
    vault_id: "demo-personal",
    user_id: "demo",
    type: "expense",
    amount: 12,
    category: "Suscripciones",
    description: "Spotify",
    date: daysAgo(3),
    created_at: new Date().toISOString(),
  },
  {
    id: "t4",
    vault_id: "demo-personal",
    user_id: "demo",
    type: "expense",
    amount: 28,
    category: "Transporte",
    description: "Abono mensual",
    date: daysAgo(5),
    created_at: new Date().toISOString(),
  },
  {
    id: "t5",
    vault_id: "demo-personal",
    user_id: "demo",
    type: "expense",
    amount: 65,
    category: "Ocio",
    description: "Concierto",
    date: daysAgo(7),
    created_at: new Date().toISOString(),
  },
];

export const DEMO_WEEK_TX = DEMO_TRANSACTIONS.map((t) => ({
  type: t.type,
  amount: Number(t.amount),
  date: t.date,
}));

export const DEMO_LAST30_TX = DEMO_WEEK_TX;
