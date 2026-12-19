"use client";

interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
}

export default function Skeleton({ className, width, height }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-slate-200 rounded-md ${className || ""}`}
      style={{ width, height }}
    />
  );
}
