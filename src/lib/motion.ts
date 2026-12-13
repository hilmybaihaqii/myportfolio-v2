// Nilai & helper animasi yang dipakai bersama oleh GSAP dan Framer Motion

export const EASE_LUX = [0.16, 1, 0.3, 1] as const;
export const EASE_CURTAIN = [0.76, 0, 0.24, 1] as const;

export const MOBILE_BREAKPOINT = 768;

export const isMobileViewport = () => window.innerWidth < MOBILE_BREAKPOINT;

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// true hanya untuk perangkat dengan mouse sungguhan (bukan layar sentuh)
export const hasFinePointer = () =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;
