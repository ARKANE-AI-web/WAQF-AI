import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-xl border border-waqf-gold/30 bg-white px-4 text-sm text-waqf-text-dark placeholder:text-waqf-green/60 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-waqf-gold",
        className,
      )}
      {...props}
    />
  );
}