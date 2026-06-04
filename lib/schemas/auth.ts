import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
});

export const onboardingStep2Schema = z.object({
  name: z
    .string()
    .min(2, "Mínimo 2 caracteres")
    .max(40, "Máximo 40 caracteres"),
  age: z.coerce
    .number()
    .int()
    .min(13, "Debes tener al menos 13 años")
    .max(100, "Edad inválida"),
});

export const vaultSchema = z.object({
  name: z.string().min(1, "Nombre requerido").max(30, "Máximo 30 caracteres"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color inválido"),
  icon: z.string().min(1, "Icono requerido"),
});

export const onboardingStep3Schema = z.object({
  businessVaults: z.array(vaultSchema).max(3, "Máximo 3 empresas"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type OnboardingStep2Input = z.infer<typeof onboardingStep2Schema>;
export type OnboardingStep3Input = z.infer<typeof onboardingStep3Schema>;
