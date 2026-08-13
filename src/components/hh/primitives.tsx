import { cn } from "@/lib/utils";
import type { ReactNode, ButtonHTMLAttributes } from "react";

export function Badge({
  children,
  tone = "ink",
  className,
}: {
  children: ReactNode;
  tone?: "ink" | "lime" | "tropic";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "label-mono inline-flex items-center gap-2 rounded-full border px-3 py-1.5",
        tone === "ink" && "border-border bg-secondary/60 text-foreground/80",
        tone === "lime" && "border-lime/40 bg-lime/10 text-lime",
        tone === "tropic" && "border-tropic/40 bg-tropic/10 text-tropic",
        className,
      )}
    >
      {children}
    </span>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline";
  size?: "md" | "lg";
};

export function Btn({ variant = "primary", size = "md", className, ...props }: BtnProps) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-display font-bold tracking-tight transition-all duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45",
        size === "lg" ? "px-7 py-4 text-base" : "px-5 py-3 text-sm",
        variant === "primary" &&
          "bg-primary text-primary-foreground shadow-[0_14px_40px_-16px_var(--lime)] hover:brightness-110",
        variant === "outline" &&
          "border border-border bg-secondary/40 text-foreground hover:border-lime/50 hover:bg-secondary/70",
        variant === "ghost" && "text-foreground/70 hover:text-foreground",
        className,
      )}
    />
  );
}

export function SectionLabel({ n, children }: { n: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="label-mono text-lime">{n}</span>
      <span className="h-px flex-1 bg-border" />
      <span className="label-mono text-muted-foreground">{children}</span>
    </div>
  );
}