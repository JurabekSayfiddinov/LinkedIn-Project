"use client";

interface AvatarProps {
  src?: string | null;
  fallback?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_MAP: Record<string, string> = {
  sm: "w-6 h-6 text-xs",
  md: "w-8 h-8 text-sm",
  lg: "w-10 h-10 text-base",
  xl: "w-12 h-12 text-lg",
};

const SIZE_DIM: Record<string, number> = {
  sm: 24,
  md: 32,
  lg: 40,
  xl: 48,
};

export default function Avatar({ src, fallback = "G", size = "md", className }: AvatarProps) {
  const initials = (fallback || "G").slice(0, 1).toUpperCase();
  const dim = SIZE_DIM[size];

  if (src) {
    return (
      <img
        src={src}
        alt="avatar"
        className={`rounded-full ${className || ""}`}
        style={{ width: dim, height: dim }}
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-full bg-[#5c4033] text-white font-medium ${SIZE_MAP[size]} ${className || ""}`}
      style={{ width: dim, height: dim }}
    >
      {initials}
    </div>
  );
}
