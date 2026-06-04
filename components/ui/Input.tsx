import { forwardRef } from "react";
import { cn } from "@/lib/utils/cn";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-[var(--text-secondary)]"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full px-4 py-3 rounded-[var(--radius-lg)]",
            "bg-[var(--surface-2)] border border-transparent",
            "text-[var(--text-primary)] font-body text-base",
            "placeholder:text-[var(--text-muted)]",
            "outline-none transition-all duration-150",
            "focus:border-[var(--primary)] focus:shadow-[0_0_0_3px_var(--shadow-glow)]",
            error && "border-danger focus:border-danger focus:shadow-[0_0_0_3px_rgba(239,68,68,0.2)]",
            className
          )}
          {...props}
        />
        {error && (
          <span className="text-xs text-danger">{error}</span>
        )}
        {!error && hint && (
          <span className="text-xs text-[var(--text-muted)]">{hint}</span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
