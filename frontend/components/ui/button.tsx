import type React from "react"
import { forwardRef } from "react"
import { cn } from "@/lib/utils"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "destructive"
  size?: "sm" | "md" | "lg" | "icon"
}

export const buttonVariants = {
  variant: {
    default: "btn-primary",
    outline: "btn-secondary",
    ghost: "btn-ghost",
    destructive: "px-6 py-2.5 bg-[color:var(--destructive-500)] text-white hover:bg-[color:var(--destructive-500)]/90",
  },
  size: {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg",
    icon: "h-10 w-10 p-0",
  },
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-[10px] transition-all duration-120 disabled:opacity-50 disabled:cursor-not-allowed"

    return (
      <button
        ref={ref}
        className={cn(baseStyles, buttonVariants.variant[variant], buttonVariants.size[size], className)}
        {...props}
      />
    )
  },
)

Button.displayName = "Button"

export { Button }
