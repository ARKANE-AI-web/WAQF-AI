"use client";

import * as React from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { cn } from "@/lib/utils";

type ToastType = "success" | "error";

type ToastItem = {
  id: number;
  title: string;
  description?: string;
  type?: ToastType;
};

const ToastContext = React.createContext<{
  pushToast: (toast: Omit<ToastItem, "id">) => void;
} | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const pushToast = React.useCallback((toast: Omit<ToastItem, "id">) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), ...toast }]);
  }, []);

  return (
    <ToastContext.Provider value={{ pushToast }}>
      <ToastPrimitives.Provider swipeDirection="left">
        {children}
        {toasts.map((toast) => (
          <ToastPrimitives.Root
            key={toast.id}
            duration={3500}
            onOpenChange={(open) => {
              if (!open) setToasts((prev) => prev.filter((t) => t.id !== toast.id));
            }}
            className={cn(
              "grid min-w-[280px] gap-1 rounded-xl border bg-surface p-4 shadow-lg transition-all",
              toast.type === "success" && "border-green-200",
              toast.type === "error" && "border-red-200",
            )}
          >
            <ToastPrimitives.Title className="text-sm font-semibold text-text">
              {toast.title}
            </ToastPrimitives.Title>
            {toast.description ? (
              <ToastPrimitives.Description className="text-xs text-muted">
                {toast.description}
              </ToastPrimitives.Description>
            ) : null}
          </ToastPrimitives.Root>
        ))}
        <ToastPrimitives.Viewport className="fixed bottom-4 left-4 z-[100] flex w-full max-w-sm flex-col gap-2 outline-none" />
      </ToastPrimitives.Provider>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}
