import type { Planet } from "@/lib/game/data";
import { cn } from "@/lib/utils";

export function PlanetOrb({ planet, size = 120, locked = false, ring = true, className }: { planet: Planet; size?: number; locked?: boolean; ring?: boolean; className?: string }) {
  const [a, b, c] = planet.colors;
  return (
    <div className={cn("relative grid place-items-center", className)} style={{ width: size, height: size }}>
      <div
        className={cn("absolute inset-0 rounded-full transition", locked && "grayscale opacity-50")}
        style={{
          background: `radial-gradient(circle at 32% 28%, ${a}, ${b} 45%, ${c} 80%)`,
          boxShadow: `0 0 ${size / 3}px -${size / 12}px ${b}, inset -${size / 8}px -${size / 10}px ${size / 5}px oklch(0 0 0 / 45%)`,
        }}
      />
      {ring && (
        <div
          className={cn("absolute rounded-[50%] border-2", locked && "opacity-30")}
          style={{ width: size * 1.55, height: size * 0.38, borderColor: `color-mix(in oklab, ${a} 70%, transparent)`, transform: "rotate(-18deg)" }}
        />
      )}
      <span className="relative font-display font-bold text-foreground drop-shadow" style={{ fontSize: size / 4 }}>
        {locked ? "🔒" : planet.icon}
      </span>
    </div>
  );
}
