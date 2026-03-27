import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

type BadgeVariant = "default" | "cyan" | "violet" | "lime" | "danger" | "warning" | "success";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-bg-elevated text-txt-muted border-border",
  cyan:    "bg-cyan/10 text-cyan border-cyan/30",
  violet:  "bg-violet/10 text-violet border-violet/30",
  lime:    "bg-lime/10 text-lime border-lime/30",
  danger:  "bg-danger/10 text-danger border-danger/30",
  warning: "bg-warning/10 text-warning border-warning/30",
  success: "bg-success/10 text-success border-success/30",
};

export function Badge({ className, variant = "default", children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function entityTypeToBadgeVariant(entityType: string): BadgeVariant {
  const t = entityType.toLowerCase();
  if (t.includes("concept") || t.includes("topic")) return "cyan";
  if (t.includes("method") || t.includes("algorithm") || t.includes("approach")) return "violet";
  if (t.includes("result") || t.includes("finding") || t.includes("metric")) return "lime";
  if (t.includes("author") || t.includes("person") || t.includes("researcher")) return "warning";
  if (t.includes("dataset") || t.includes("resource")) return "success";
  return "default";
}
