import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-[120px] w-full rounded-xl border border-waqf-gold/30 bg-white px-4 py-3 text-sm text-waqf-text-dark placeholder:text-waqf-green/60 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-waqf-gold",
        className,
      )}
      {...props}
    />
  );
}