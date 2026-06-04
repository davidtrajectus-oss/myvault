"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { OnboardingStep1 } from "./steps/Step1";
import { OnboardingStep2 } from "./steps/Step2";
import { OnboardingStep3 } from "./steps/Step3";

export type OnboardingData = {
  name: string;
  age: number;
};

const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? "100%" : "-100%",
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({
    x: dir < 0 ? "100%" : "-100%",
    opacity: 0,
  }),
};

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [userData, setUserData] = useState<OnboardingData>({
    name: "",
    age: 0,
  });

  function goNext() {
    setDir(1);
    setStep((s) => s + 1);
  }

  function goPrev() {
    setDir(-1);
    setStep((s) => s - 1);
  }

  const theme = userData.age > 0 && userData.age >= 18 ? "pro" : "junior";

  return (
    <div
      data-theme={theme}
      className="min-h-screen bg-[var(--bg)] overflow-hidden"
    >
      {/* Progress dots */}
      {step > 0 && (
        <div className="flex gap-2 justify-center pt-8">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-1 rounded-full transition-all duration-300"
              style={{
                width: step === i ? "24px" : "8px",
                backgroundColor:
                  step >= i ? "var(--primary)" : "var(--surface-2)",
              }}
            />
          ))}
        </div>
      )}

      <AnimatePresence mode="wait" custom={dir}>
        {step === 0 && (
          <motion.div
            key="step-0"
            custom={dir}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <OnboardingStep1 onNext={goNext} />
          </motion.div>
        )}
        {step === 1 && (
          <motion.div
            key="step-1"
            custom={dir}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <OnboardingStep2
              onNext={(data) => {
                setUserData(data);
                goNext();
              }}
              onBack={goPrev}
            />
          </motion.div>
        )}
        {step === 2 && (
          <motion.div
            key="step-2"
            custom={dir}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <OnboardingStep3 userData={userData} onBack={goPrev} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
