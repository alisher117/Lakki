import type { SVGProps } from "react";

/** Stroke icons (24×24, currentColor) and the few filled shapes the page draws. All decorative: aria-hidden. */
type IconProps = SVGProps<SVGSVGElement>;

const stroke = (props: IconProps) => ({
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...props,
});

export const PatIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a8 8 0 0 0 16 0v-3a2 2 0 0 0-4 0" />
  </svg>
);

export const FeedIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z" />
    <path d="M18 12v.5" />
    <path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33" />
  </svg>
);

export const PlayIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M4.5 9.5c5 0 10 3 12.5 9.5M7 5c5 2 9 6 10.5 12M3.5 13.5c4 0 7 2 9 7" />
  </svg>
);

export const BathIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z" />
    <path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97" />
  </svg>
);

export const MenuIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const CloseIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const ChevronLeftIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

export const ChevronRightIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);

export const PawMark = (p: IconProps) => (
  <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden {...p}>
    <ellipse cx="22" cy="40" rx="10" ry="14" />
    <ellipse cx="40" cy="20" rx="10" ry="14" />
    <ellipse cx="62" cy="20" rx="10" ry="14" />
    <ellipse cx="80" cy="40" rx="10" ry="14" />
    <path d="M51 47c-17 0-31 18-31 32 0 10 8 15 17 13 6-1 9-4 14-4s8 3 14 4c9 2 17-3 17-13 0-14-14-32-31-32z" />
  </svg>
);

export const QuoteMark = (p: IconProps) => (
  <svg width="36" height="28" viewBox="0 0 36 28" fill="currentColor" aria-hidden {...p}>
    <path d="M0 28V16C0 6 5 1 14 0l1 5c-5 1-7 4-7 9h7v14H0zm21 0V16c0-10 5-15 14-16l1 5c-5 1-7 4-7 9h7v14H21z" />
  </svg>
);

export const HeartShape = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3 1.6-1.8 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z" />
  </svg>
);

export const FishShape = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="var(--color-ink)" strokeWidth="1.2" aria-hidden {...p}>
    <path d="M3 12c2.5-4 6-5.5 9.5-5.5S19 9 21 12c-2 3-5 5.5-8.5 5.5S5.5 16 3 12z" />
    <path d="M3 12L0.8 8.5M3 12L0.8 15.5" />
    <circle cx="16.5" cy="11" r="1" fill="var(--color-ink)" />
  </svg>
);

export const StarShape = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="var(--color-ink)" strokeWidth="1" aria-hidden {...p}>
    <path d="M12 2.5l2.6 6.1 6.6.6-5 4.4 1.5 6.5L12 16.7l-5.7 3.4 1.5-6.5-5-4.4 6.6-.6z" />
  </svg>
);

export const BubbleShape = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="rgb(255 255 255 / 0.65)" stroke="#fff" strokeWidth="1.5" aria-hidden {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 9a4 4 0 0 1 3-2.5" stroke="var(--color-bubble)" />
  </svg>
);
