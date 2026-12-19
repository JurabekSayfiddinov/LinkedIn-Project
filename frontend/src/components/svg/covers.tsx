"use client";

import * as React from "react";

// ===== Cover Designs (8 SVG covers) =====
const COVER_DEFINITIONS: Record<string, string> = {
  "gradient-circles": [
    '<defs>',
    '<radialGradient id="cover1-grad1" cx="30%" cy="30%" r="70%">',
    '<stop offset="0%" stop-color="#0a66c2" stop-opacity="0.15"/>',
    '<stop offset="100%" stop-color="#0a66c2" stop-opacity="0"/>',
    '</radialGradient>',
    '<radialGradient id="cover1-grad2" cx="70%" cy="70%" r="60%">',
    '<stop offset="0%" stop-color="#7c5cff" stop-opacity="0.15"/>',
    '<stop offset="100%" stop-color="#7c5cff" stop-opacity="0"/>',
    '</radialGradient>',
    '</defs>',
    '<rect width="100%" height="100%" fill="#f4f2ee"/>',
    '<circle cx="20%" cy="20%" r="40%" fill="url(#cover1-grad1)"/>',
    '<circle cx="80%" cy="80%" r="35%" fill="url(#cover1-grad2)"/>',
    '<path d="M0 100 Q 500 80 1000 100" stroke="rgba(10,102,194,0.1)" fill="none" strokeWidth="2"/>',
  ].join(""),

  "mesh-waves": [
    '<defs>',
    '<linearGradient id="cover2-grad" x1="0%" y1="0%" x2="100%" y2="100%">',
    '<stop offset="0%" stop-color="#eef3f8"/>',
    '<stop offset="100%" stop-color="#f4f2ee"/>',
    '</linearGradient>',
    '</defs>',
    '<rect width="100%" height="100%" fill="url(#cover2-grad)"/>',
    '<path d="M0 200 Q 250 50 500 200 T 1000 200" stroke="rgba(10,102,194,0.08)" fill="none" strokeWidth="3"/>',
    '<path d="M0 150 Q 250 200 500 150 T 1000 150" stroke="rgba(124,92,255,0.08)" fill="none" strokeWidth="2"/>',
  ].join(""),

  geometric: [
    '<rect width="100%" height="100%" fill="#f4f2ee"/>',
    '<rect x="10%" y="10%" width="80%" height="10%" fill="#0a66c2" opacity="0.1"/>',
    '<rect x="20%" y="30%" width="60%" height="8%" fill="#7c5cff" opacity="0.1"/>',
    '<rect x="15%" y="50%" width="70%" height="6%" fill="#0a66c2" opacity="0.15"/>',
    '<rect x="25%" y="70%" width="50%" height="5%" fill="#7c5cff" opacity="0.1"/>',
    '<circle cx="85%" cy="15%" r="8%" fill="#0a66c2" opacity="0.08"/>',
    '<circle cx="15%" cy="85%" r="6%" fill="#7c5cff" opacity="0.08"/>',
  ].join(""),

  topographic: [
    '<rect width="100%" height="100%" fill="#f4f2ee"/>',
    '<path d="M0 100 Q 200 40 400 100 T 800 100 T 1000 100" stroke="rgba(10,102,194,0.15)" fill="none" strokeWidth="2"/>',
    '<path d="M0 140 Q 200 80 400 140 T 800 140 T 1000 140" stroke="rgba(10,102,194,0.1)" fill="none" strokeWidth="2"/>',
    '<path d="M0 180 Q 200 120 400 180 T 800 180 T 1000 180" stroke="rgba(10,102,194,0.05)" fill="none" strokeWidth="1"/>',
  ].join(""),

  aurora: [
    '<defs>',
    '<linearGradient id="cover5-grad" x1="0%" y1="0%" x2="100%" y2="0%">',
    '<stop offset="0%" stop-color="#0a66c2" stop-opacity="0.1"/>',
    '<stop offset="50%" stop-color="#7c5cff" stop-opacity="0.15"/>',
    '<stop offset="100%" stop-color="#0a66c2" stop-opacity="0.1"/>',
    '</linearGradient>',
    '</defs>',
    '<rect width="100%" height="100%" fill="#f4f2ee"/>',
    '<path d="M0 50 Q 200 0 400 50 T 800 50 T 1000 50" stroke="url(#cover5-grad)" fill="none" strokeWidth="4"/>',
    '<circle cx="50%" cy="50%" r="30%" fill="#7c5cff" opacity="0.08"/>',
  ].join(""),

  prism: [
    '<rect width="100%" height="100%" fill="#f4f2ee"/>',
    '<path d="M500 0 L1000 200 L500 200 Z" fill="#0a66c2" opacity="0.08"/>',
    '<path d="M0 0 L500 200 L0 200 Z" fill="#7c5cff" opacity="0.08"/>',
    '<circle cx="50%" cy="50%" r="20%" fill="white" opacity="0.5"/>',
  ].join(""),

  "soft-mesh": [
    '<defs>',
    '<radialGradient id="cover7-grad" cx="50%" cy="50%" r="50%">',
    '<stop offset="0%" stop-color="#7c5cff" stop-opacity="0.12"/>',
    '<stop offset="100%" stop-color="#0a66c2" stop-opacity="0.04"/>',
    '</radialGradient>',
    '</defs>',
    '<rect width="100%" height="100%" fill="#f4f2ee"/>',
    '<circle cx="50%" cy="50%" r="60%" fill="url(#cover7-grad)"/>',
  ].join(""),

  "grid-dots": [
    '<rect width="100%" height="100%" fill="#f4f2ee"/>',
    '<pattern id="dots" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">',
    '<circle cx="20" cy="20" r="2" fill="#0a66c2" opacity="0.1"/>',
    '</pattern>',
    '<rect width="100%" height="100%" fill="url(#dots)"/>',
    '<circle cx="50%" cy="50%" r="25%" fill="#0a66c2" opacity="0.08"/>',
  ].join(""),
};

export const COVER_DESIGNS: { id: string; name: string; svg: string }[] = Object.entries(
  COVER_DEFINITIONS
).map(([id, svg]) => ({ id, name: id, svg }));

export function CoverBanner({ designId = "gradient-circles", className }: { designId?: string; className?: string }) {
  const svg = COVER_DEFINITIONS[designId] || COVER_DEFINITIONS["gradient-circles"];
  return (
    <div
      className={`relative w-full h-48 rounded-t-card overflow-hidden ${className || ""}`}
      dangerouslySetInnerHTML={{ __html: `<svg width="100%" height="100%" viewBox="0 0 1000 200" xmlns="http://www.w3.org/2000/svg">${svg}</svg>` }}
    />
  );
}

// ===== Channel & Company Logos =====
export function ChannelTech() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#0a66c2" opacity="0.1" stroke="#0a66c2" strokeWidth="2"/>
      <path d="M8 8l8 8M16 8l-8 8" stroke="#0a66c2" strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  );
}

export function ChannelBusiness() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#f59e0b" opacity="0.1" stroke="#f59e0b" strokeWidth="2"/>
      <path d="M8 24V8h16v16z" stroke="#f59e0b" strokeWidth="2.5" fill="none"/>
      <path d="M12 12h8v8h-8z" fill="#f59e0b"/>
    </svg>
  );
}

export function ChannelEducation() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#10b981" opacity="0.1" stroke="#10b981" strokeWidth="2"/>
      <path d="M8 8L16 4L24 8L16 12Z" stroke="#10b981" strokeWidth="2.5" fill="none"/>
      <path d="M12 16h8v8h-8z" fill="#10b981" opacity="0.6"/>
    </svg>
  );
}

export function ChannelCareer() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#ef4444" opacity="0.1" stroke="#ef4444" strokeWidth="2"/>
      <path d="M16 6L6 16v6h6v6h6v-6h6V16L16 6Z" stroke="#ef4444" strokeWidth="2.5" fill="none"/>
    </svg>
  );
}

export function ChannelHealth() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#ec4899" opacity="0.1" stroke="#ec4899" strokeWidth="2"/>
      <path d="M16 8c-3.3 0-6 2.7-6 6s2.7 6 6 6 6-2.7 6-6-2.7-6-6-6zM16 8v6M16 14v-6M10 14h6M22 14h-6" stroke="#ec4899" strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  );
}

export const CHANNEL_LOGOS: Record<string, React.ComponentType> = {
  texnologii: ChannelTech,
  "biznes-i-ekonomika": ChannelBusiness,
  obrazovanie: ChannelEducation,
  "kar'era-i-rabota": ChannelCareer,
  "zdorov'ye": ChannelHealth,
};

// ===== Company Logos (8) =====
export function CompanyAirtel() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#f59e0b" opacity="0.15"/>
      <path d="M8 24h16L16 8z" fill="#f59e0b"/>
    </svg>
  );
}

export function CompanyUN() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#0a66c2" opacity="0.15"/>
      <path d="M8 8h16v16H8z" fill="#0a66c2" opacity="0.6"/>
      <circle cx="16" cy="16" r="6" fill="white"/>
    </svg>
  );
}

export function CompanyZip() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#fbbf24" opacity="0.15"/>
      <path d="M8 8L24 24M24 8L8 24" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  );
}

export function CompanyRTSU() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#10b981" opacity="0.15"/>
      <path d="M16 6L26 16L16 26L6 16Z" fill="#10b981" opacity="0.8"/>
    </svg>
  );
}

export function CompanyCanva() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#ef4444" opacity="0.15"/>
      <path d="M8 8L24 8L16 24Z" fill="#ef4444"/>
    </svg>
  );
}

export function CompanyBuffer() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#3b82f6" opacity="0.15"/>
      <rect x="6" y="12" width="8" height="8" rx="2" fill="#3b82f6"/>
      <rect x="18" y="12" width="8" height="8" rx="2" fill="#3b82f6" opacity="0.5"/>
    </svg>
  );
}

export function CompanyNotion() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#000" opacity="0.05"/>
      <path d="M8 8h8v8H8z" fill="black"/>
      <path d="M16 16h8v8h-8z" fill="black" opacity="0.3"/>
    </svg>
  );
}

export function CompanyCapCut() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#d97706" opacity="0.15"/>
      <path d="M8 8h8v8H8zM16 16h8v8h-8z" fill="#d97706" opacity="0.7"/>
    </svg>
  );
}

export const COMPANY_LOGOS: Record<string, React.ComponentType> = {
  airtel: CompanyAirtel,
  un: CompanyUN,
  zip: CompanyZip,
  rtsu: CompanyRTSU,
  canva: CompanyCanva,
  buffer: CompanyBuffer,
  notion: CompanyNotion,
  capcut: CompanyCapCut,
};
