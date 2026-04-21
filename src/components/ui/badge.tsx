import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
    {
        variants: {
            variant: {
                default:
                    "border-transparent bg-primary text-primary-foreground hover:bg-primary/90",
                secondary:
                    "border-transparent bg-slate-100 text-foreground hover:bg-slate-200/80",
                destructive:
                    "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/90",
                outline: "text-slate-950 dark:text-slate-50",
                success:
                    "border-transparent bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25",
                warning:
                    "border-transparent bg-amber-500/15 text-amber-600 hover:bg-amber-500/25",
                info:
                    "border-transparent bg-sky-500/15 text-sky-600 hover:bg-sky-500/25",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> { }

function Badge({ className, variant, ...props }: BadgeProps) {
    return (
        <div className={cn(badgeVariants({ variant }), className)} {...props} />
    )
}

export { Badge, badgeVariants }
