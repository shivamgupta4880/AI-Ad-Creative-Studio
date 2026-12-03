import { cn } from "@/lib/cn";

/** Mark: a 4:5 ad frame with a saffron price-tag dot. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden>
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8B6CFF" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="#12121c" stroke="rgba(255,255,255,.12)" />
      <rect x="9" y="7" width="14" height="17.5" rx="3.5" fill="none" stroke="url(#logo-g)" strokeWidth="2.4" />
      <path d="M12.5 19.5l2.6-3.2 2 2.2 1.6-1.6 1.8 2.6" fill="none" stroke="url(#logo-g)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="23" cy="8" r="3.3" fill="#FF9F1C" stroke="#12121c" strokeWidth="1.6" />
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-semibold tracking-[-0.02em] text-fg">AI Ad Creative Studio</span>
        {!compact && <span className="mt-1 text-[11px] text-subtle">by S&amp;S Global AI</span>}
      </span>
    </span>
  );
}
