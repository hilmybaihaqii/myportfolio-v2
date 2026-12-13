'use client';

import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, Observer, useGSAP } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface MarqueeProps {
  children: React.ReactNode;
  reverse?: boolean;
  duration?: number;
  /** true: melambat sampai berhenti dengan halus (mis. saat lightbox galeri terbuka), false: jalan lagi */
  paused?: boolean;
  className?: string;
}

const HOVER_SPEED = 0.25;

// Marquee tanpa batas: dipercepat oleh scroll, melambat saat di-hover, dan bisa di-drag / dilempar
export default function Marquee({ children, reverse = false, duration = 35, paused = false, className }: MarqueeProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const didDragRef = useRef(false);
  const pausedRef = useRef(paused);
  const settleRef = useRef<() => void>(() => {});

  useGSAP(
    () => {
      const row = rowRef.current;
      const track = trackRef.current;
      if (!row || !track || prefersReducedMotion()) return;

      const loop = gsap.fromTo(
        track,
        { xPercent: reverse ? -50 : 0 },
        { xPercent: reverse ? 0 : -50, duration, ease: 'none', repeat: -1 }
      );
      // Mulai jauh dari titik nol supaya loop tidak berhenti saat arahnya dibalik
      loop.totalTime(duration * 1000);

      // Arah waktu loop (1 = maju) terhadap arah gerak di layar
      const sign = reverse ? -1 : 1;
      let direction = 1;
      let isHovered = false;
      let isPressed = false;

      const settle = () => {
        const speed = isPressed || pausedRef.current ? 0 : direction * (isHovered ? HOVER_SPEED : 1);
        gsap.to(loop, { timeScale: speed, duration: 0.8, ease: 'power2.out', overwrite: true });
      };

      settleRef.current = settle;
      if (pausedRef.current) loop.timeScale(0);

      const kick = (speed: number) => {
        gsap.to(loop, { timeScale: speed, duration: 0.25, overwrite: true, onComplete: settle });
      };

      ScrollTrigger.create({
        trigger: row,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          if (isHovered || isPressed || pausedRef.current) return;
          const velocity = self.getVelocity();
          direction = velocity < 0 ? -1 : 1;
          kick(direction * (1 + Math.min(Math.abs(velocity) / 400, 4)));
        },
      });

      Observer.create({
        target: row,
        type: 'pointer,touch',
        dragMinimum: 4,
        onHover: () => {
          isHovered = true;
          settle();
        },
        onHoverEnd: () => {
          isHovered = false;
          settle();
        },
        onPress: () => {
          isPressed = true;
          didDragRef.current = false;
          settle();
        },
        onDrag: (self) => {
          didDragRef.current = true;
          const loopDistance = track.offsetWidth / 2;
          loop.totalTime(loop.totalTime() - sign * (self.deltaX / loopDistance) * duration);
        },
        onRelease: (self) => {
          isPressed = false;
          if (!didDragRef.current) return settle();

          // Lempar: kecepatan lepas menentukan arah & dorongan awal
          const velocity = self.velocityX;
          direction = sign * (velocity < 0 ? 1 : -1);
          kick(direction * (1 + Math.min(Math.abs(velocity) / 300, 6)));
        },
      });
    },
    { scope: rowRef, dependencies: [reverse, duration], revertOnUpdate: true }
  );

  useEffect(() => {
    pausedRef.current = paused;
    settleRef.current();
  }, [paused]);

  // Klik pada link dibatalkan jika pointer baru saja dipakai untuk drag
  const handleClickCapture = (e: React.MouseEvent) => {
    if (!didDragRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    didDragRef.current = false;
  };

  return (
    <div
      ref={rowRef}
      onClickCapture={handleClickCapture}
      onDragStart={(e) => e.preventDefault()}
      className={cn('flex w-full overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing', className)}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
