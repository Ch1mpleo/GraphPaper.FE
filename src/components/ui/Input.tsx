"use client";

import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-txt-muted uppercase tracking-wider"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full bg-bg-elevated text-txt-primary placeholder:text-txt-faint",
            "border border-border rounded-lg px-3 py-2 text-sm",
            "outline-none transition-all duration-150",
            "focus:border-cyan/60 focus:shadow-[0_0_0_3px_rgba(34,211,238,0.1)]",
            "hover:border-border-bright",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            error && "border-danger/60 focus:border-danger focus:shadow-[0_0_0_3px_rgba(251,113,133,0.1)]",
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-danger">{error}</p>}
        {hint && !error && <p className="text-xs text-txt-faint">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
export { Input };
