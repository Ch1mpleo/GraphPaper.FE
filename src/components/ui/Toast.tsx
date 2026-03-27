"use client";

import { cn } from "@/lib/utils";
import { X, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { useEffect, useState, createContext, useContext, useCallback } from "react";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

function ToastNotification({
  item,
  onRemove,
}: {
  item: ToastItem;
  onRemove: (id: string) => void;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showTimer = setTimeout(() => setVisible(true), 10);
    const hideTimer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onRemove(item.id), 300);
    }, 4000);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [item.id, onRemove]);

  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0" />,
    error:   <AlertCircle className="h-4 w-4 text-danger flex-shrink-0" />,
    info:    <Info className="h-4 w-4 text-cyan flex-shrink-0" />,
  };

  const borders = {
    success: "border-success/30",
    error:   "border-danger/30",
    info:    "border-cyan/30",
  };

  return (
    <div
      className={cn(
        "flex items-start gap-3 bg-bg-elevated border rounded-xl px-4 py-3 shadow-panel",
        "transition-all duration-300 max-w-sm",
        borders[item.type],
        visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4"
      )}
    >
      {icons[item.type]}
      <p className="text-sm text-txt-primary flex-1 leading-snug">{item.message}</p>
      <button
        onClick={() => {
          setVisible(false);
          setTimeout(() => onRemove(item.id), 300);
        }}
        className="text-txt-faint hover:text-txt-muted transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((message: string, type: ToastType = "info") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 pointer-events-none">
        <div className="flex flex-col gap-2 pointer-events-auto">
          {toasts.map((item) => (
            <ToastNotification key={item.id} item={item} onRemove={remove} />
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  );
}
