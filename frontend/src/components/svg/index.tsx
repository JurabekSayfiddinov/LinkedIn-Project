"use client";

import * as React from "react";

// ===== ProLink Logo =====
export function PLinkLogo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-label="ProLink logo"
    >
      <defs>
        <linearGradient id="plink-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0a66c2" />
          <stop offset="100%" stopColor="#378fe9" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#plink-logo-grad)" />
      <path
        d="M10 10h6v6h-6zM16 10h6v6h-6zM10 16h12v6H10z"
        fill="white"
      />
    </svg>
  );
}

// ===== Reaction Icons =====
export function ReactionLike({ size = 20, active = false }: { size?: number; active?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={active ? "animate-bounce" : ""}
    >
      <path
        d="M1 21h4V9H4v3c0 2.8 0 5.2 2.2 6.4 1.2 0 2.4-.2 3.2-1V9h4l3 3v12H1z"
        fill={active ? "#0a66c2" : "#949aa2"}
      />
    </svg>
  );
}

export function ReactionCelebrate({ size = 20, active = false }: { size?: number; active?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={active ? "animate-bounce" : ""}
    >
      <path
        d="M3 3v3h3v3h3v-3h3V6h-3V3zm12 3v3h3v3h3v-3h3V6h-3V3zM3 15v3h3v3h3v-3h3v-3h-3V15zM12 15v3h3v3h3v-3h3v-3h-3V15z"
        fill={active ? "#fbbf24" : "#949aa2"}
      />
    </svg>
  );
}

export function ReactionSupport({ size = 20, active = false }: { size?: number; active?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={active ? "animate-bounce" : ""}
    >
      <path
        d="M12 22c-4.97 0-9-4.03-9-9s4.03-9 9-9 9 4.03 9 9-4.03 9-9 9zm0-16c-3.87 0-7 3.13-7 7s3.13 7 7 7 7-3.13 7-7-3.13-7-7-7zm0 12c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"
        fill={active ? "#10b981" : "#949aa2"}
      />
      <path
        d="M8 12c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2z"
        fill={active ? "#10b981" : "#949aa2"}
      />
    </svg>
  );
}

export function ReactionLove({ size = 20, active = false }: { size?: number; active?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={active ? "animate-bounce" : ""}
    >
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={active ? "#ef4444" : "#949aa2"}
      />
    </svg>
  );
}

export function ReactionInsightful({ size = 20, active = false }: { size?: number; active?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={active ? "animate-bounce" : ""}
    >
      <path
        d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"
        fill={active ? "#f59e0b" : "#949aa2"}
      />
      <path
        d="M15 15a2 2 0 11-4 0 2 2 0 014 0z"
        fill={active ? "#f59e0b" : "#949aa2"}
      />
    </svg>
  );
}

export function ReactionFunny({ size = 20, active = false }: { size?: number; active?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={active ? "animate-bounce" : ""}
    >
      <path
        d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.09 8.45 9.82-.33.1-.69.2-1.08.2-.42 0-.79-.08-1.15-.24C4.24 20.2 2 17.76 2 12c0-3.87 3.13-7 7-7s7 3.13 7 7c0 5.76-2.24 8.2-5.92 9.88-.35.16-.76.24-1.2.24-.39 0-.75-.1-1.08-.2C18.34 21.09 22 16.99 22 12z"
        fill={active ? "#fbbf24" : "#949aa2"}
      />
      <path d="M11 15a1 1 0 11-2 0 1 1 0 012 0zM16.19 15a1 1 0 11-2 0 1 1 0 012 0z" fill={active ? "#fbbf24" : "#949aa2"} />
      <path d="M9.5 10.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5-1.5.67-1.5 1.5z" fill={active ? "#fbbf24" : "#949aa2"} />
    </svg>
  );
}

export const REACTION_ICONS: Record<string, React.ComponentType<{ size?: number; active?: boolean }>> = {
  Like: ReactionLike,
  Celebrate: ReactionCelebrate,
  Support: ReactionSupport,
  Love: ReactionLove,
  Insightful: ReactionInsightful,
  Funny: ReactionFunny,
};

const REACTION_LABELS: Record<string, string> = {
  Like: "Нравится",
  Celebrate: "Поздравить",
  Support: "Поддержать",
  Love: "Люблю",
  Insightful: "Полезно",
  Funny: "Смешно",
};

export { REACTION_LABELS };

// ===== Navigation Icons =====
export function NavHome({ active = false }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"
        fill={active ? "#0a66c2" : "#949aa2"}
      />
    </svg>
  );
}

export function NavNetwork({ active = false }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M16 8a2 2 0 11-4 0 2 2 0 014 0zM12 20a2 2 0 11-4 0 2 2 0 014 0zM8 12a2 2 0 11-4 0 2 2 0 014 0zM16 16a2 2 0 11-4 0 2 2 0 014 0zM12 4a2 2 0 11-4 0 2 2 0 014 0zM20 12a2 2 0 11-4 0 2 2 0 014 0zM4 16a2 2 0 11-4 0 2 2 0 014 0zM20 20a2 2 0 11-4 0 2 2 0 014 0zM4 4a2 2 0 11-4 0 2 2 0 014 0z"
        fill={active ? "#0a66c2" : "#949aa2"}
      />
    </svg>
  );
}

export function NavJobs({ active = false }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M16 21V7a4 4 0 00-4-4H5a4 4 0 00-4 4v14a4 4 0 004 4h7a4 4 0 004-4zm0 0h7a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h7z"
        fill={active ? "#0a66c2" : "#949aa2"}
      />
    </svg>
  );
}

export function NavMessages({ active = false }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 8a1 1 0 011-1h16a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1V8zm1-1h14l1 1-.167 1H4z"
        fill={active ? "#0a66c2" : "#949aa2"}
      />
    </svg>
  );
}

export function NavBell({ active = false }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13 7V6a2 2 0 00-2-2H6a2 2 0 00-2 2v1a3 3 0 003 3v4a1 1 0 001 1h10a1 1 0 001-1v-4a3 3 0 003-3z"
        fill={active ? "#0a66c2" : "#949aa2"}
      />
    </svg>
  );
}

export function NavMe({ active = false }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M19 21V19a2 2 0 00-2-2H7a2 2 0 00-2 2v2H5v-8a8 8 0 1116 0v8zM7 11a3 3 0 116 0 3 3 0 01-6 0z"
        fill={active ? "#0a66c2" : "#949aa2"}
      />
    </svg>
  );
}

export const NAV_ICONS: Record<string, React.ComponentType<{ active?: boolean }>> = {
  Home: NavHome,
  Network: NavNetwork,
  Jobs: NavJobs,
  Messages: NavMessages,
  Bell: NavBell,
  Me: NavMe,
};

// ===== Puzzle Icons =====
export function PuzzleZip({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect width="20" height="20" x="2" y="2" rx="4" fill="var(--color-brand)" opacity="0.1" stroke="var(--color-brand)" strokeWidth="2" />
      <path d="M6 6h6v6H6z" fill="var(--color-brand)" />
      <path d="M12 12h6v6h-6z" fill="var(--color-brand)" opacity="0.5" />
    </svg>
  );
}

export function PuzzleSumbreak({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect width="20" height="20" x="2" y="2" rx="4" fill="#10b981" opacity="0.1" stroke="#10b981" strokeWidth="2" />
      <circle cx="7" cy="7" r="3" fill="#10b981" />
      <circle cx="17" cy="7" r="3" fill="#10b981" opacity="0.5" />
      <circle cx="7" cy="17" r="3" fill="#10b981" opacity="0.5" />
      <circle cx="17" cy="17" r="3" fill="#10b981" />
    </svg>
  );
}

export function PuzzlePatches({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect width="20" height="20" x="2" y="2" rx="4" fill="#a855f7" opacity="0.1" stroke="#a855f7" strokeWidth="2" />
      <path d="M6 6l6 6M12 6l-6 6" stroke="#a855f7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function PuzzleMiniSudoku({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect width="20" height="20" x="2" y="2" rx="4" fill="#3b82f6" opacity="0.1" stroke="#3b82f6" strokeWidth="2" />
      <path d="M6 6h6v6H6zM12 6h6v6h-6zM6 12h6v6H6zM12 12h6v6h-6z" fill="var(--color-brand)" opacity="0.6" />
    </svg>
  );
}

export const PUZZLE_ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  zip: PuzzleZip,
  sumbreak: PuzzleSumbreak,
  patches: PuzzlePatches,
  minisudoku: PuzzleMiniSudoku,
};

// Re-export cover designs and logos
export {
  COVER_DESIGNS,
  CoverBanner,
  CHANNEL_LOGOS,
  COMPANY_LOGOS,
  ChannelTech,
  ChannelBusiness,
  ChannelEducation,
  ChannelCareer,
  ChannelHealth,
  CompanyAirtel,
  CompanyUN,
  CompanyZip,
  CompanyRTSU,
  CompanyCanva,
  CompanyBuffer,
  CompanyNotion,
  CompanyCapCut,
} from "./covers";
