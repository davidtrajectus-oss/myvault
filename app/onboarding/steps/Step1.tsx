"use client";

import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Props {
  onNext: () => void;
}

export function OnboardingStep1({ onNext }: Props) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      {/* Logo animado */}
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
        className="w-24 h-24 rounded-[var(--radius-2xl)] bg-[var(--primary)] flex items-center justify-center shadow-glow mb-8"
      >
        <Sparkles className="w-12 h-12 text-white" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="font-display text-4xl font-bold text-[var(--text-primary)] leading-tight mb-3"
      >
        Tu dinero.
        <br />
        <span style={{ color: "var(--primary)" }}>Separado.</span> En orden.
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="text-[var(--text-secondary)] text-base max-w-xs mb-12"
      >
        Gestiona tu dinero personal y el de tus negocios sin confundirlos nunca
        más.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="w-full max-w-xs"
      >
        <Button onClick={onNext} size="lg" fullWidth>
          Empezar
          <ArrowRight className="w-5 h-5" />
        </Button>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-[var(--text-muted)] text-xs mt-6"
      >
        Gratis para siempre en lo básico
      </motion.p>
    </div>
  );
}
