"use client";

interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  round?: boolean;
}

export default function Skeleton({ className, width, height, round = false }: SkeletonProps) {
  return (
    <div
      className={`skeleton-shimmer rounded-${round ? "full" : "md"} ${className || ""}`}
      style={{ width, height }}
    />
  );
}

export function SkeletonLine({ width = "100%", height = "16px", className }: { width?: string | number; height?: string | number; className?: string }) {
  return <Skeleton width={width} height={height} className={className} />;
}

export function SkeletonCircle({ size = "40px", className }: { size?: string | number; className?: string }) {
  return <Skeleton width={size} height={size} round className={className} />;
}

export function SkeletonAvatar({ className }: { className?: string }) {
  return <Skeleton width="40px" height="40px" round className={className} />;
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={`flex flex-col gap-3 ${className || ""}`}>
      {[...Array(lines)].map((_, i) => (
        <SkeletonLine
          key={i}
          width={i === lines - 1 ? "60%" : "100%"}
          className="h-5"
        />
      ))}
    </div>
  );
}
