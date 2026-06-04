"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(data: LoginInput) {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: data.email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setLoading(false);
    if (!error) setSent(true);
  }

  return (
    <div
      data-theme="junior"
      className="min-h-screen bg-[var(--bg)] flex flex-col items-center justify-center px-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm flex flex-col gap-8"
      >
        {/* Logo */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-[var(--radius-2xl)] bg-[var(--primary)] shadow-glow mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
            MyVault
          </h1>
          <p className="text-[var(--text-secondary)] text-sm mt-1">
            Tu dinero. Separado. En orden.
          </p>
        </div>

        {sent ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[var(--surface)] rounded-[var(--radius-2xl)] p-6 text-center"
          >
            <Mail className="w-10 h-10 text-[var(--primary)] mx-auto mb-3" />
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] mb-2">
              Revisa tu email
            </h2>
            <p className="text-[var(--text-secondary)] text-sm">
              Enviamos un enlace mágico a{" "}
              <span className="text-[var(--accent)]">{getValues("email")}</span>
              . Haz clic en él para entrar.
            </p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              placeholder="tu@email.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />
            <Button type="submit" loading={loading} fullWidth size="lg">
              Continuar con email
            </Button>
            <p className="text-xs text-[var(--text-muted)] text-center">
              Sin contraseñas. Te enviamos un enlace de acceso.
            </p>
          </form>
        )}
      </motion.div>
    </div>
  );
}
