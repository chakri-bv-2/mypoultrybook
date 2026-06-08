import { SVGProps } from 'react';

const s = (p: SVGProps<SVGSVGElement>) => ({
  width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none',
  stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const, ...p,
});

export const DashboardIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...s(p)}><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></svg>
);
export const FlockIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...s(p)}><path d="M12 5a3 3 0 0 1 3 3c0 1.5-1 2.5-1 4l3 1-2 2 1 4H6l1-4-2-2 3-1c0-1.5-1-2.5-1-4a3 3 0 0 1 3-3Z" /></svg>
);
export const EggIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...s(p)}><path d="M12 2c3.5 0 6 5 6 9a6 6 0 0 1-12 0c0-4 2.5-9 6-9Z" /></svg>
);
export const MoneyIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...s(p)}><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /></svg>
);
export const CartIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...s(p)}><circle cx="9" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" /><path d="M2 3h3l2.4 12.2A2 2 0 0 0 9.4 17h7.7a2 2 0 0 0 2-1.6L21 7H6" /></svg>
);
export const ReportIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...s(p)}><path d="M4 4h12l4 4v12H4z" /><path d="M8 13v4M12 10v7M16 14v3" /></svg>
);
export const BirdIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...s(p)}><path d="M16 7h.01" /><path d="M3.4 18a8 8 0 0 1 11.6-9.9V6a3 3 0 0 1 3 3l2 .5-2 1.5a8 8 0 0 1-8 7H7l-2 2v-3Z" /></svg>
);
export const TrendIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...s(p)}><path d="M3 17l6-6 4 4 7-7" /><path d="M21 8v4h-4" /></svg>
);
export const MinusIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...s(p)}><circle cx="12" cy="12" r="9" /><path d="M8 12h8" /></svg>
);
export const PercentIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...s(p)}><path d="M19 5 5 19" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></svg>
);
export const LogoutIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...s(p)}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5M21 12H9" /></svg>
);
