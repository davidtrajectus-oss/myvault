export * from "./database";
import type { Vault } from "./database";

export interface VaultWithBalance extends Vault {
  balance: number;
  monthly_income: number;
  monthly_expenses: number;
  monthly_change_percent: number;
}

export interface DashboardData {
  total_balance: number;
  monthly_income: number;
  monthly_expenses: number;
  vaults: VaultWithBalance[];
}
