import { z } from "zod";

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.coerce
    .number()
    .positive("El monto debe ser mayor que 0")
    .max(999999999, "Monto demasiado alto"),
  vault_id: z.string().uuid("Bolsillo inválido"),
  category: z.string().min(1, "Categoría requerida"),
  description: z.string().max(200, "Máximo 200 caracteres").optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
});

export type TransactionInput = z.infer<typeof transactionSchema>;
