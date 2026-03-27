"use client";

import { cn } from "@/lib/utils";
import type { EntityData } from "@/lib/api/types";
import { Badge, entityTypeToBadgeVariant } from "@/components/ui/Badge";
import { X, Atom, Network } from "lucide-react";
import { useEffect } from "react";

interface EntityPanelProps {
  entity: EntityData | null;
  onClose: () => void;
}

export function EntityPanel({ entity, onClose }: EntityPanelProps) {
  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300",
          entity ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={cn(
          "fixed top-0 right-0 z-50 h-full w-full sm:w-[400px] lg:w-[440px]",
          "bg-bg-surface border-l border-border shadow-panel",
          "transition-transform duration-300 ease-out",
          entity ? "translate-x-0" : "translate-x-full"
        )}
      >
        {entity && (
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 p-5 pb-4 border-b border-border">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-cyan/10 border border-cyan/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Atom className="h-4 w-4 text-cyan" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-txt-primary leading-snug break-words">
                    {entity.name}
                  </h2>
                  <div className="mt-1.5">
                    <Badge variant={entityTypeToBadgeVariant(entity.entityType)}>
                      {entity.entityType}
                    </Badge>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-md text-txt-faint hover:text-txt-primary hover:bg-bg-elevated transition-colors flex-shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {entity.description ? (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Network className="h-3.5 w-3.5 text-cyan" />
                    <span className="text-[10px] font-mono text-txt-faint uppercase tracking-wider">
                      Description
                    </span>
                  </div>
                  <p className="text-sm text-txt-muted leading-relaxed whitespace-pre-wrap break-words">
                    {entity.description}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-txt-faint italic">No description available.</p>
              )}
            </div>

            {/* Footer hint */}
            <div className="px-5 py-3 border-t border-border">
              <p className="text-[10px] font-mono text-txt-faint text-center">
                Press <kbd className="px-1 py-0.5 bg-bg-elevated border border-border rounded text-[9px]">ESC</kbd> to close
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
