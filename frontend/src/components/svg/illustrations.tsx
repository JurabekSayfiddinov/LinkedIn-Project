"use client";

import * as React from "react";

// ===== Empty State Illustrations =====
export function EmptyFeed() {
  return (
    <svg width="240" height="240" viewBox="0 0 240 240" fill="none">
      <rect width="240" height="240" rx="24" fill="var(--color-text-muted)" opacity="0.08"/>
      <circle cx="120" cy="72" r="18" fill="var(--color-brand)" opacity="0.2"/>
      <path d="M84 168Q120 192 156 168" stroke="var(--color-brand)" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <circle cx="120" cy="168" r="4" fill="var(--color-brand)"/>
      <rect x="60" y="100" width="24" height="8" rx="4" fill="var(--color-text-muted)" opacity="0.3"/>
      <rect x="100" y="100" width="40" height="8" rx="4" fill="var(--color-text-muted)" opacity="0.3"/>
      <rect x="150" y="100" width="24" height="8" rx="4" fill="var(--color-text-muted)" opacity="0.3"/>
    </svg>
  );
}

export function EmptyNotifications() {
  return (
    <svg width="240" height="240" viewBox="0 0 240 240" fill="none">
      <rect width="240" height="240" rx="24" fill="var(--color-text-muted)" opacity="0.08"/>
      <path d="M90 90h60v40H90z" fill="var(--color-text-muted)" opacity="0.15"/>
      <path d="M120 72L140 96L120 120" stroke="var(--color-brand)" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <circle cx="120" cy="72" r="6" fill="var(--color-brand)"/>
      <path d="M100 140Q120 160 140 140" stroke="var(--color-brand)" strokeWidth="3" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

export function EmptyConnections() {
  return (
    <svg width="240" height="240" viewBox="0 0 240 240" fill="none">
      <rect width="240" height="240" rx="24" fill="var(--color-text-muted)" opacity="0.08"/>
      <circle cx="72" cy="72" r="14" fill="var(--color-brand)" opacity="0.2"/>
      <circle cx="168" cy="72" r="14" fill="var(--color-premium)" opacity="0.2"/>
      <path d="M86 86Q120 120 154 86" stroke="var(--color-text-muted)" strokeWidth="2" fill="none"/>
      <path d="M86 86Q120 48 154 86" stroke="var(--color-text-muted)" strokeWidth="2" fill="none"/>
    </svg>
  );
}

export function EmptyExperience({ className }: { className?: string }) {
  return (
    <svg
      width="240"
      height="240"
      viewBox="0 0 240 240"
      fill="none"
      className={className}
    >
      <rect width="240" height="240" rx="24" fill="var(--color-text-muted)" opacity="0.08"/>
      <path d="M72 120h96" stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="72" cy="120" r="6" fill="var(--color-brand)"/>
      <circle cx="168" cy="120" r="6" fill="var(--color-brand)"/>
      <rect x="112" y="140" width="40" height="8" rx="4" fill="var(--color-text-muted)" opacity="0.3"/>
      <rect x="112" y="156" width="56" height="8" rx="4" fill="var(--color-text-muted)" opacity="0.3"/>
    </svg>
  );
}

export function EmptySearch() {
  return (
    <svg width="240" height="240" viewBox="0 0 240 240" fill="none">
      <rect width="240" height="240" rx="24" fill="var(--color-text-muted)" opacity="0.08"/>
      <circle cx="120" cy="84" r="28" stroke="var(--color-brand)" strokeWidth="3" fill="none"/>
      <path d="M144 108L164 128" stroke="var(--color-brand)" strokeWidth="3" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

export function EmptyError() {
  return (
    <svg width="240" height="240" viewBox="0 0 240 240" fill="none">
      <rect width="240" height="240" rx="24" fill="var(--color-text-muted)" opacity="0.08"/>
      <path d="M120 72L144 120L120 168" stroke="var(--color-text-muted)" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <path d="M96 120L144 120" stroke="var(--color-text-muted)" strokeWidth="3" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

export const EMPTY_ILLUSTRATIONS: Record<string, React.ComponentType> = {
  feed: EmptyFeed,
  notifications: EmptyNotifications,
  connections: EmptyConnections,
  experience: EmptyExperience,
  search: EmptySearch,
  error: EmptyError,
};

// ===== Decorative Gradient Blobs =====
export function GradientBlob({ className }: { className?: string }) {
  return (
    <div
      className={`absolute rounded-full blur-3xl opacity-30 animate-blob ${className || ""}`}
      style={{
        width: "400px",
        height: "400px",
        background: "radial-gradient(circle at center, rgba(10, 102, 194, 0.15) 0%, rgba(10, 102, 194, 0) 70%)",
      }}
    />
  );
}

export function PremiumSparkles({ className }: { className?: string }) {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className || ""}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="absolute text-yellow-400/60 animate-pulse"
          style={{
            top: Math.random() * 100,
            left: Math.random() * 100,
            fontSize: 12 + Math.random() * 20,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${1 + Math.random() * 2}s`,
          }}
        >
          ✨
        </div>
      ))}
    </div>
  );
}

// ===== Ad Banner SVG =====
export function AdBannerSVG() {
  return (
    <svg width="100%" height="160" viewBox="0 0 400 160" fill="none" role="img" aria-label="See who's hiring on LinkedIn">
      <defs>
        <linearGradient id="ad-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0a66c2"/>
          <stop offset="100%" stop-color="#378fe9"/>
        </linearGradient>
      </defs>
      <rect width="400" height="160" rx="14" fill="url(#ad-grad)"/>
      <rect x="20" y="40" width="60" height="80" rx="8" fill="white" opacity="0.2"/>
      <circle cx="50" cy="80" r="16" fill="white" opacity="0.3"/>
      <rect x="260" y="32" width="120" height="96" rx="6" fill="white" opacity="0.15"/>
      <rect x="280" y="56" width="80" height="48" rx="4" fill="white" opacity="0.3"/>
      <rect x="280" y="112" width="60" height="16" rx="4" fill="white" opacity="0.2"/>
      <text x="240" y="80" fontFamily="Inter, sans-serif" fontSize="16" fontWeight="700" fill="white" textAnchor="middle" dominantBaseline="middle">
        See who's hiring
      </text>
    </svg>
  );
}
