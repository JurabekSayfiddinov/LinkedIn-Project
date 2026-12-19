"use client";

interface EmptyStateProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

const illustrations: Record<string, React.ReactNode> = {
  feed: (
    <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
      <path d="M50 50h100v100H50z" fill="var(--color-text-muted)" opacity="0.1" />
      <circle cx="100" cy="60" r="20" fill="var(--color-brand)" opacity="0.3" />
      <path d="M70 140Q100 160 130 140" stroke="var(--color-brand)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="100" cy="140" r="4" fill="var(--color-brand)" />
    </svg>
  ),
  notifications: (
    <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
      <path d="M80 80h40v40H80z" fill="var(--color-text-muted)" opacity="0.1" />
      <path d="M100 60L120 80L100 100" stroke="var(--color-brand)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="100" cy="60" r="6" fill="var(--color-brand)" />
    </svg>
  ),
  connections: (
    <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
      <circle cx="60" cy="60" r="12" fill="var(--color-brand)" opacity="0.3" />
      <circle cx="140" cy="60" r="12" fill="var(--color-premium)" opacity="0.3" />
      <path d="M72 72Q100 100 128 72" stroke="var(--color-text-muted)" strokeWidth="2" fill="none" />
      <path d="M72 72Q100 40 128 72" stroke="var(--color-text-muted)" strokeWidth="2" fill="none" />
    </svg>
  ),
  experience: (
    <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
      <path d="M60 100h80" stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="60" cy="100" r="6" fill="var(--color-brand)" />
      <circle cx="140" cy="100" r="6" fill="var(--color-brand)" />
    </svg>
  ),
  search: (
    <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
      <circle cx="100" cy="70" r="25" stroke="var(--color-brand)" strokeWidth="3" fill="none" />
      <path d="M120 90L140 110" stroke="var(--color-brand)" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  ),
  error: (
    <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
      <path d="M100 60L120 100L100 140" stroke="var(--color-text-muted)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M80 100L120 100" stroke="var(--color-text-muted)" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  ),
};

export default function EmptyState({
  title,
  subtitle,
  action,
  className,
}: EmptyStateProps) {
  const illustration = illustrations[title.toLowerCase().replace(/\s+/g, "")] || illustrations.feed;

  return (
    <div className={`flex flex-col items-center justify-center py-20 text-center ${className || ""}`}>
      <div className="w-48 h-48 flex items-center justify-center mb-6 opacity-60">
        {illustration}
      </div>
      <h3 className="text-lg font-semibold text-text-primary mb-2">{title}</h3>
      {subtitle && <p className="text-text-muted text-sm max-w-xs mb-6">{subtitle}</p>}
      {action}
    </div>
  );
}
