"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, ArrowLeft, Zap, Shield } from "lucide-react";
import { onboardingStep2Schema, type OnboardingStep2Input } from "@/lib/schemas/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { OnboardingData } from "../page";

interface Props {
  onNext: (data: OnboardingData) => void;
  onBack: () => void;
}

export function OnboardingStep2({ onNext, onBack }: Props) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<OnboardingStep2Input>({
    resolver: zodResolver(onboardingStep2Schema),
    mode: "onChange",
  });

  const age = watch("age");
  const numAge = Number(age);
  const isJunior = numAge > 0 && numAge < 18;
  const isPro = numAge >= 18 && numAge <= 100;

  return (
    <div className="min-h-screen flex flex-col justify-center px-6 pt-16 pb-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-sm mx-auto w-full"
      >
        <h2 className="font-display text-3xl font-bold text-[var(--text-primary)] mb-2">
          Cuéntanos sobre ti
        </h2>
        <p className="text-[var(--text-secondary)] text-sm mb-8">
          Personalizamos la app según tu perfil.
        </p>

        <form
          onSubmit={handleSubmit((data) =>
            onNext({ name: data.name, age: Number(data.age) })
          )}
          className="flex flex-col gap-5"
        >
          <Input
            label="Nombre"
            placeholder="¿Cómo te llaman?"
            autoComplete="given-name"
            error={errors.name?.message}
            {...register("name")}
          />

          <Input
            label="Edad"
            type="number"
            inputMode="numeric"
            placeholder="¿Cuántos años tienes?"
            error={errors.age?.message}
            {...register("age")}
          />

          {/* Modo detectado */}
          <AnimatePresence mode="wait">
            {isJunior && (
              <motion.div
                key="junior"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex gap-3 p-4 rounded-[var(--radius-xl)] bg-[var(--surface)] border border-[var(--primary)]/30">
                  <Zap className="w-5 h-5 text-[var(--primary)] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)] mb-0.5">
                      Activando Vault Junior
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Interfaz optimizada para emprendedores que empiezan.
                      Diseño más visual, feedback más claro.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
            {isPro && (
              <motion.div
                key="pro"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div
                  data-theme="pro"
                  className="flex gap-3 p-4 rounded-[var(--radius-xl)] bg-[var(--surface)] border border-[var(--primary)]/40"
                >
                  <Shield className="w-5 h-5 text-[var(--primary)] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)] mb-0.5">
                      Activando Vault Pro
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Vista profesional con métricas detalladas, análisis
                      avanzados y diseño premium.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-3 mt-2">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={onBack}
              className="flex-shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Button type="submit" size="lg" fullWidth>
              Continuar
              <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
