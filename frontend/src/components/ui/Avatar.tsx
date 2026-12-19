"use client";

interface AvatarProps {
  src?: string | null;
  fallback?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_DIM: Record<string, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64,
};

function gradientForSeed(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const gradients = [
    { start: "#0a66c2", end: "#7c5cff" },
    { start: "#10b981", end: "#059669" },
    { start: "#f59e0b", end: "#ef4444" },
    { start: "#a855f7", end: "#ec4899" },
    { start: "#3b82f6", end: "#06b6d4" },
    { start: "#d97706", end: "#f97316" },
  ];
  return gradients[Math.abs(hash) % gradients.length];
}

export default function Avatar({
  src,
  fallback = "U",
  size = "md",
  className,
}: AvatarProps) {
  const dim = SIZE_DIM[size];
  const initials = (fallback || "U").slice(0, 1).toUpperCase();
  const { start, end } = gradientForSeed(fallback || "U");

  if (src) {
    return (
      <img
        src={src}
        alt="avatar"
        className={`rounded-full ${className || ""}`}
        width={dim}
        height={dim}
        style={{ objectFit: "cover" }}
        loading="lazy"
      />
    );
  }

  const gradId = `avatar-grad-${fallback.replace(/\s+/g, "-")}`;

  return (
    <div
      className={`flex items-center justify-center rounded-full bg-bg-card border border-border text-white font-medium shadow-card ${className || ""}`}
      style={{ width: dim, height: dim }}
    >
      <svg
        width={dim}
        height={dim}
        className="rounded-full"
        viewBox="0 0 100 100"
        role="img"
        aria-label={fallback}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={start} />
            <stop offset="100%" stopColor={end} />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="48" fill={`url(#${gradId})`} />
        <text
          x="50%"
          y="55%"
          dominantBaseline="middle"
          textAnchor="middle"
          fill="white"
          fontFamily="Inter, sans-serif"
          fontSize={Math.max(12, dim * 0.35)}
          fontWeight="700"
          letterSpacing="-1"
        >
          {initials}
        </text>
      </svg>
    </div>
  );
}

export function AvatarRing({
  src,
  fallback,
  size = "lg",
  online = false,
}: {
  src?: string | null;
  fallback?: string;
  size?: "sm" | "md" | "lg" | "xl";
  online?: boolean;
}) {
  const dim = SIZE_DIM[size];
  return (
    <div className="relative inline-block">
      {online && (
        <div
          className="absolute -top-1 -left-1 w-full h-full rounded-full border-2 border-brand/40 p-[1px] animate-ping"
        />
      )}
      <div className="relative z-10">
        <Avatar src={src} fallback={fallback} size={size} />
      </div>
      {online && (
        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-bg-card" />
      )}
    </div>
  );
}
