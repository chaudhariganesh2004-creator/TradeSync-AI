import React from "react";
import { cn } from "@/lib/utils";

export function Panel({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-800/90 bg-[#0B1221] shadow-[0_4px_20px_rgba(2,6,23,0.45)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function PanelHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 border-b border-slate-800/80 px-5 py-4",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function PanelBody({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-5", className)} {...props}>
      {children}
    </div>
  );
}

type TerminalBadgeTone = "neutral" | "emerald" | "amber" | "cyan" | "danger";

const badgeTones: Record<TerminalBadgeTone, string> = {
  neutral: "border-slate-700/90 bg-slate-900/90 text-slate-200",
  emerald: "border-emerald-500/40 bg-emerald-500/12 text-emerald-300",
  amber: "border-amber-500/40 bg-amber-500/12 text-amber-300",
  cyan: "border-sky-500/40 bg-sky-500/12 text-sky-300",
  danger: "border-rose-500/40 bg-rose-500/12 text-rose-300",
};

export function TerminalBadge({
  tone = "neutral",
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: TerminalBadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium tracking-tight",
        badgeTones[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

type TerminalButtonTone = "emerald" | "slate" | "outline" | "ghost";
type TerminalButtonSize = "sm" | "md" | "lg";

const buttonTones: Record<TerminalButtonTone, string> = {
  emerald:
    "border border-emerald-500 bg-emerald-500 text-slate-950 font-semibold hover:bg-emerald-400 active:bg-emerald-600 shadow-sm shadow-emerald-950/50",
  slate:
    "border border-slate-700 bg-slate-800/90 text-slate-100 hover:bg-slate-700 hover:border-slate-600",
  outline:
    "border border-slate-700/90 bg-[#0F172A] text-slate-100 hover:border-emerald-500/50 hover:text-white",
  ghost:
    "border border-transparent bg-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white",
};

const buttonSizes: Record<TerminalButtonSize, string> = {
  sm: "min-h-9 px-3 text-xs rounded-lg",
  md: "min-h-10 px-4 text-xs rounded-lg",
  lg: "min-h-11 px-5 text-sm rounded-xl",
};

export function TerminalButton({
  tone = "slate",
  size = "md",
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: TerminalButtonTone;
  size?: TerminalButtonSize;
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium tracking-tight transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80 disabled:pointer-events-none disabled:opacity-45 cursor-pointer",
        buttonTones[tone],
        buttonSizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function MeterBar({
  value,
  max = 100,
  className,
  fillClassName,
}: {
  value: number;
  max?: number;
  className?: string;
  fillClassName?: string;
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-slate-800",
        className
      )}
    >
      <div
        className={cn(
          "h-full rounded-full bg-emerald-400 transition-all duration-500 ease-out",
          fillClassName
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
