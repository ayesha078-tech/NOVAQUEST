/** @jsxRuntime classic */
import React, { type ReactNode } from "react";
import { avatarEmoji, type Difficulty } from "@/lib/game/data";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elementName: string]: unknown;
    }
  }
}
import { levelInfo } from "@/lib/game/engine";
import { cn } from "@/lib/utils";

export function AvatarBubble({ avatar, size = "md" }: { avatar: string; size?: "sm" | "md" | "lg" }) {
  const cls = { sm: "size-10 text-xl", md: "size-16 text-3xl", lg: "size-28 text-6xl" }[size];
  return (
    <div className={cn("grid shrink-0 place-items-center rounded-full bg-gradient-primary p-0.75 shadow-glow", cls)}>
      <div className="grid size-full place-items-center rounded-full bg-background">
        <span aria-hidden="true">{avatarEmoji(avatar)}</span>
      </div>
    </div>
  );
}

export function XpBar({ xp, compact = false }: { xp: number; compact?: boolean }) {
  const info = levelInfo(xp);
  return (
    <div className="w-full">
      {!compact && (
        <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
          <span>Level {info.level} · {info.title}</span>
          <span>{info.current} / {info.needed} XP</span>
        </div>
      )}
      <div className="h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={info.current} aria-valuemin={0} aria-valuemax={info.needed} aria-label="XP progress to next level">
        <div className="h-full rounded-full bg-gradient-primary shadow-glow-accent transition-all duration-700" style={{ width: `${Math.round(info.progress * 100)}%` }} />
      </div>
    </div>
  );
}

export function StatCard({ icon, value, label }: { icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <div className="glass flex items-center gap-3 rounded-2xl p-4">
      <div className="text-3xl" aria-hidden="true">{icon}</div>
      <div className="min-w-0">
        <div className="font-display text-2xl font-bold leading-tight">{value}</div>
        <div className="truncate text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: string; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="glass flex flex-col items-center rounded-3xl px-6 py-12 text-center">
      <div className="mb-3 text-5xl" aria-hidden="true">{icon}</div>
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function GlowButtonLink({ to, children, variant = "primary" }: { to: "/profile" | "/galaxy" | "/dashboard" | "/planner"; children: ReactNode; variant?: "primary" | "ghost" }) {
  return (
    <Link
      to={to}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold transition hover:scale-[1.03]",
        variant === "primary" ? "bg-gradient-primary text-primary-foreground shadow-glow" : "glass text-foreground",
      )}
    >
      {children}
    </Link>
  );
}

export const DIFF_STYLE: Record<Difficulty, string> = {
  Easy: "bg-success/20 text-success",
  Medium: "bg-warning/20 text-warning",
  Hard: "bg-destructive/20 text-destructive",
};
