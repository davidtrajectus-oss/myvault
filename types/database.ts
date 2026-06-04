export type UserMode = "junior" | "pro";
export type VaultType = "personal" | "business";
export type TransactionType = "income" | "expense";
export type InsightSeverity = "info" | "warning" | "alert";

export interface User {
  id: string;
  name: string;
  age: number;
  mode: UserMode;
  created_at: string;
}

export interface Vault {
  id: string;
  user_id: string;
  name: string;
  type: VaultType;
  color: string;
  icon: string;
  is_archived: boolean;
  created_at: string;
}

export interface Transaction {
  id: string;
  vault_id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string | null;
  date: string;
  created_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  vault_id: string | null;
  name: string;
  icon: string;
  color: string;
  is_default: boolean;
}

export interface Insight {
  id: string;
  user_id: string;
  type: string;
  message: string;
  severity: InsightSeverity;
  is_read: boolean;
  created_at: string;
}

// Supabase Database type — mirrors the Postgres schema
export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: Omit<User, "created_at">;
        Update: Partial<Omit<User, "id" | "created_at">>;
        Relationships: [];
      };
      vaults: {
        Row: Vault;
        Insert: Omit<Vault, "id" | "created_at">;
        Update: Partial<Omit<Vault, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
      transactions: {
        Row: Transaction;
        Insert: Omit<Transaction, "id" | "created_at">;
        Update: Partial<Omit<Transaction, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
      categories: {
        Row: Category;
        Insert: Omit<Category, "id">;
        Update: Partial<Omit<Category, "id" | "user_id">>;
        Relationships: [];
      };
      insights: {
        Row: Insight;
        Insert: Omit<Insight, "id" | "created_at">;
        Update: Partial<Omit<Insight, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_mode: UserMode;
      vault_type: VaultType;
      transaction_type: TransactionType;
      insight_severity: InsightSeverity;
    };
  };
}
