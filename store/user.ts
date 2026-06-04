"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, Vault } from "@/types/database";

interface UserStore {
  user: User | null;
  vaults: Vault[];
  setUser: (user: User | null) => void;
  setVaults: (vaults: Vault[]) => void;
  updateVault: (id: string, updates: Partial<Vault>) => void;
  reset: () => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      user: null,
      vaults: [],
      setUser: (user) => set({ user }),
      setVaults: (vaults) => set({ vaults }),
      updateVault: (id, updates) =>
        set((state) => ({
          vaults: state.vaults.map((v) =>
            v.id === id ? { ...v, ...updates } : v
          ),
        })),
      reset: () => set({ user: null, vaults: [] }),
    }),
    {
      name: "myvault-user",
      partialize: (state) => ({ user: state.user }),
    }
  )
);
