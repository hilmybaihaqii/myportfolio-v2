'use client';

import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { EASE_LUX, hasFinePointer } from '@/lib/motion';

const CLICKABLE_SELECTOR =
  'a, button, [role="button"], input[type="submit"], input[type="button"], [data-cursor="pointer"]';
const ACTIVE_CLASS = 'has-custom-cursor';
// Elemen dengan data-cursor-label="View" mengubah kursor jadi cakram terang berisi teks itu
const LABEL_SELECTOR = '[data-cursor-label]';

// Pegas titik dalam: instan & presisi
const DOT_SPRING = { stiffness: 1000, damping: 50, mass: 0.1 };
// Pegas cincin luar: inersia lembut & mewah
const RING_SPRING = { stiffness: 260, damping: 28, mass: 0.45 };
// Pegas peredam bentuk elips agar tidak pernah glitch saat masuk ke tombol
const DEFORM_SPRING = { stiffness: 400, damping: 32, mass: 0.2 };

// Tarikan magnet lembut ke arah tengah tombol (30%)
const MAGNETIC_PULL = 0.3;

export default function CustomCursor() {
  const [isClickable, setIsClickable] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  // label: teks cakram yang aktif (null = tidak ada); shownLabel: teks terakhir, tetap tampil selama cakram menyusut
  const [label, setLabel] = useState<string | null>(null);
  const [shownLabel, setShownLabel] = useState('');
  const labelRef = useRef<string | null>(null);

  const hoveredElRef = useRef<Element | null>(null);
  const magneticRectRef = useRef<DOMRect | null>(null);
  const isClickableRef = useRef(false);
  const angleRef = useRef(0);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringTargetX = useMotionValue(-100);
  const ringTargetY = useMotionValue(-100);

  const opacity = useMotionValue(0);

  const dotX = useSpring(mouseX, DOT_SPRING);
  const dotY = useSpring(mouseY, DOT_SPRING);
  const ringX = useSpring(ringTargetX, RING_SPRING);
  const ringY = useSpring(ringTargetY, RING_SPRING);

  const velocityX = useVelocity(ringX);
  const velocityY = useVelocity(ringY);

  const rotate = useTransform([velocityX, velocityY], ([vx, vy]: number[]) => {
    const speed = Math.hypot(vx, vy);
    if (speed > 60) {
      angleRef.current = (Math.atan2(vy, vx) * 180) / Math.PI;
    }
    return angleRef.current;
  });

  const rawScaleX = useTransform([velocityX, velocityY], ([vx, vy]: number[]) => {
    if (isClickableRef.current) return 1;
    return 1 + Math.min(Math.hypot(vx, vy) / 1600, 0.38);
  });

  const rawScaleY = useTransform([velocityX, velocityY], ([vx, vy]: number[]) => {
    if (isClickableRef.current) return 1;
    return 1 - Math.min(Math.hypot(vx, vy) / 3200, 0.24);
  });

  const scaleX = useSpring(rawScaleX, DEFORM_SPRING);
  const scaleY = useSpring(rawScaleY, DEFORM_SPRING);

  useEffect(() => {
    if (!hasFinePointer()) return;

    document.documentElement.classList.add(ACTIVE_CLASS);

    const handleMove = (e: MouseEvent) => {
      const cx = e.clientX;
      const cy = e.clientY;

      mouseX.set(cx);
      mouseY.set(cy);
      opacity.set(1);

      const rect = magneticRectRef.current;
      if (rect) {
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        ringTargetX.set(cx + (centerX - cx) * MAGNETIC_PULL);
        ringTargetY.set(cy + (centerY - cy) * MAGNETIC_PULL);
      } else {
        ringTargetX.set(cx);
        ringTargetY.set(cy);
      }
    };

    const handleOver = (e: MouseEvent) => {
      const target = e.target as Element | null;

      const labelEl = target?.closest?.(LABEL_SELECTOR) ?? null;
      const nextLabel = labelEl?.getAttribute('data-cursor-label') || null;
      if (nextLabel !== labelRef.current) {
        labelRef.current = nextLabel;
        setLabel(nextLabel);
        if (nextLabel) setShownLabel(nextLabel);
      }

      const clickable = target?.closest?.(CLICKABLE_SELECTOR) ?? null;

      if (clickable === hoveredElRef.current) return;

      hoveredElRef.current = clickable;
      const active = Boolean(clickable);
      isClickableRef.current = active;
      setIsClickable(active);

      if (clickable) {
        const rect = clickable.getBoundingClientRect();
        if (rect.width <= 280 && rect.height <= 90) {
          magneticRectRef.current = rect;
        } else {
          magneticRectRef.current = null;
        }
      } else {
        magneticRectRef.current = null;
      }
    };

    const handleScroll = () => {
      if (hoveredElRef.current && magneticRectRef.current) {
        magneticRectRef.current = hoveredElRef.current.getBoundingClientRect();
      }
    };

    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);
    const handleLeave = () => opacity.set(0);

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
    document.addEventListener('mouseover', handleOver, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleLeave);

    return () => {
      document.documentElement.classList.remove(ACTIVE_CLASS);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseover', handleOver);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [mouseX, mouseY, ringTargetX, ringTargetY, opacity]);

  return (
    <>
      {/* LAYER 1: Cincin Luar -> Berubah menjadi Lensa Inversi Putih Murni saat Hover */}
      {/* PENTING: Jangan dibungkus div ber-z-index agar mix-blend-difference tembus ke teks tombol */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-90 hidden [@media(hover:hover)_and_(pointer:fine)]:block mix-blend-difference will-change-transform"
        style={{ x: ringX, y: ringY, opacity }}
      >
        <motion.div
          className="-translate-x-1/2 -translate-y-1/2"
          style={{ rotate, scaleX, scaleY }}
        >
          <motion.div
            className="h-9 w-9 rounded-full border-[1.5px] border-white"
            initial={false}
            animate={{
              opacity: label ? 0 : 1,
              scale: label ? 0.6 : isPressed ? 0.85 : isClickable ? 1.65 : 1,
              // Gunakan putih murni (1) saat hover agar di atas tombol hitam warnanya 100% putih
              // dan teks putih di bawahnya otomatis terbalik menjadi 100% hitam
              backgroundColor: isClickable
                ? 'rgba(255, 255, 255, 1)'
                : 'rgba(255, 255, 255, 0)',
            }}
            transition={{ duration: 0.32, ease: EASE_LUX }}
          />
        </motion.div>
      </motion.div>

      {/* LAYER 2: Titik Tengah Presisi */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-90 hidden [@media(hover:hover)_and_(pointer:fine)]:block mix-blend-difference will-change-transform"
        style={{ x: dotX, y: dotY, opacity }}
      >
        <motion.div
          className="h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
          initial={false}
          animate={{
            // Titik menghilang saat lensa utama membesar penuh supaya tidak membalikkan warna 2 kali di tengah
            scale: isPressed ? 0.5 : isClickable || label ? 0 : 1,
          }}
          transition={{ duration: 0.2, ease: EASE_LUX }}
        />
      </motion.div>

      {/* LAYER 3: Cakram berlabel (mis. "View") di atas media; tanpa blend supaya foto di bawahnya tidak terbalik warna */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-90 hidden [@media(hover:hover)_and_(pointer:fine)]:block will-change-transform"
        style={{ x: ringX, y: ringY, opacity }}
      >
        <motion.div
          className="flex h-22 w-22 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-neutral-100 text-neutral-950"
          initial={false}
          animate={{ scale: label ? (isPressed ? 0.9 : 1) : 0, opacity: label ? 1 : 0 }}
          transition={{ duration: 0.5, ease: EASE_LUX }}
        >
          <span className="text-[13px] font-normal tracking-tight">{shownLabel}</span>
        </motion.div>
      </motion.div>
    </>
  );
}