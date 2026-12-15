import { useId } from "react";

/** An ensō, the open brush circle, drawn in the dusk gradient. */
export function Logo({ className }: { className?: string }) {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id={gradientId} x1="4" y1="6" x2="36" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2f4a7e" />
          <stop offset=".55" stopColor="#7a4d92" />
          <stop offset="1" stopColor="#c2465c" />
        </linearGradient>
      </defs>
      <path
        d="M29.5 8.2A15.5 15.5 0 1 0 34.6 22"
        stroke={`url(#${gradientId})`}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M34.6 22A15.5 15.5 0 0 0 33.4 13"
        stroke={`url(#${gradientId})`}
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity=".75"
      />
    </svg>
  );
}
