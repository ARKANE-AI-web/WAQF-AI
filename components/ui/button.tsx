import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "default" | "outline" | "ghost";
type ButtonSize = "default" | "sm" | "icon";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ className, variant = "default", size = "default", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-xl font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60",
        variant === "default" && "bg-waqf-green text-white hover:bg-waqf-olive",
        variant === "outline" && "border border-waqf-gold/40 bg-white/80 text-waqf-green hover:bg-waqf-sand",
        variant === "ghost" && "text-waqf-green/80 hover:bg-waqf-sand hover:text-waqf-green",
        size === "default" && "h-11 px-4",
        size === "sm" && "h-9 px-3 text-sm",
        size === "icon" && "h-10 w-10",
        className,
      )}
      {...props}
    />
  );
}