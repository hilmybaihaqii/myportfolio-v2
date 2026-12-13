'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { prefersReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { DocumentationItem } from '@/lib/data/experiences';
import GalleryLightbox from './GalleryLightbox';

// Saat tidak disentuh, foto berganti sendiri dengan crossfade pelan
const IDLE_MS = 3200;
// Geseran jari lebih dari ini dianggap scrub, bukan tap
const TAP_SLOP = 8;

interface Props {
  docs: DocumentationItem[];
  /** Nama instansi, untuk label aksesibilitas */
  label: string;
}

// Galeri "flipbook": satu bingkai, semua foto bertumpuk di dalamnya. Kursor yang bergerak ke kiri-kanan
// membalik foto seperti flipbook (di layar sentuh: geser jari), fotonya ikut sedikit bergeser mengikuti kursor,
// dan garis tipis di bawah menunjukkan posisinya. Monokrom sampai disentuh. Klik / tap membuka lightbox.
export default function ExperienceGallery({ docs, label }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [engaged, setEngaged] = useState(false);
  // Bingkai tempat lightbox terbang keluar; null = lightbox tertutup
  const [origin, setOrigin] = useState<HTMLElement | null>(null);
  const open = origin !== null;
  const openLightbox = () => setOrigin(frameRef.current);
  const [inView, setInView] = useState(false);
  const press = useRef<{ x: number; moved: boolean } | null>(null);
  const n = docs.length;

  // Parallax halus: foto bergeser sedikit berlawanan arah kursor, di atas pegas
  const pointerX = useMotionValue(0);
  const drift = useSpring(pointerX, { stiffness: 140, damping: 22, mass: 0.6 });
  const driftX = useTransform(drift, (v) => `${v * -1.6}%`);

  // Penanda posisi di garis bawah, meluncur dengan pegas ke foto yang aktif
  const marker = useSpring(0, { stiffness: 320, damping: 34 });
  const markerLeft = useTransform(marker, (v) => `${(v / Math.max(n, 1)) * 100}%`);
  useEffect(() => {
    marker.set(active);
  }, [active, marker]);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (engaged || open || !inView || n < 2 || prefersReducedMotion()) return;
    const timer = window.setInterval(() => setActive((a) => (a + 1) % n), IDLE_MS);
    return () => window.clearInterval(timer);
  }, [engaged, open, inView, n]);

  const scrubTo = (clientX: number) => {
    const r = frameRef.current?.getBoundingClientRect();
    if (!r) return;
    const u = Math.min(Math.max((clientX - r.left) / r.width, 0), 0.9999);
    setActive(Math.floor(u * n));
    pointerX.set(u * 2 - 1);
  };

  const release = () => {
    setEngaged(false);
    pointerX.set(0);
  };

  // Lightbox kembali ke bingkai ini; null jika bingkai sudah keluar layar (lightbox lalu memudar saja)
  const findFrame = useCallback(() => {
    const el = frameRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight ? el : null;
  }, []);

  if (n === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
      <div className="hidden md:block md:col-span-1" />
      <div className="md:col-span-7">
        <div
          ref={frameRef}
          role="button"
          tabIndex={0}
          aria-label={`${label}: photo ${active + 1} of ${n}. Move across to flip through, press to enlarge.`}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') setEngaged(true);
          }}
          onPointerMove={(e) => {
            if (e.pointerType === 'mouse') return scrubTo(e.clientX);
            if (!press.current) return;
            if (Math.abs(e.clientX - press.current.x) > TAP_SLOP) press.current.moved = true;
            scrubTo(e.clientX);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') release();
          }}
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse') return;
            press.current = { x: e.clientX, moved: false };
            setEngaged(true);
          }}
          onPointerUp={(e) => {
            if (e.pointerType === 'mouse') return;
            const tapped = press.current && !press.current.moved;
            press.current = null;
            release();
            if (tapped) openLightbox();
          }}
          onPointerCancel={() => {
            press.current = null;
            release();
          }}
          onClick={(e) => {
            // Layar sentuh membuka lewat onPointerUp; klik dari mouse atau keyboard lewat sini
            const type = (e.nativeEvent as PointerEvent).pointerType;
            if (type && type !== 'mouse') return;
            openLightbox();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openLightbox();
            } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault();
              setActive((a) => (a + (e.key === 'ArrowRight' ? 1 : -1) + n) % n);
            }
          }}
          className="relative aspect-16/10 overflow-hidden rounded-lg bg-neutral-900 cursor-pointer select-none touch-pan-y focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-neutral-500"
        >
          <motion.div className="absolute inset-0 scale-[1.06]" style={{ x: driftX }}>
            {docs.map((doc, i) => (
              <Image
                key={`${i}-${doc.image}`}
                src={doc.image}
                alt={i === active ? doc.caption : ''}
                fill
                sizes="(min-width: 768px) 56vw, 100vw"
                draggable={false}
                data-doc-index={i}
                className={cn(
                  'object-cover transition-[opacity,filter] ease-[cubic-bezier(0.16,1,0.3,1)]',
                  // Scrub = potongan cepat seperti flipbook; berganti sendiri = crossfade pelan
                  engaged ? 'duration-150' : 'duration-1000',
                  i === active ? 'opacity-100' : 'opacity-0',
                  engaged ? 'grayscale-0 brightness-100' : 'grayscale brightness-[0.72]'
                )}
              />
            ))}
          </motion.div>
        </div>

        {n > 1 && (
          <div aria-hidden className="relative mt-4 h-px bg-neutral-900">
            <motion.span className="absolute inset-y-0 bg-neutral-400" style={{ left: markerLeft, width: `${100 / n}%` }} />
          </div>
        )}
      </div>

      {origin && (
        <GalleryLightbox
          docs={docs}
          startIndex={active}
          origin={origin}
          findFrame={findFrame}
          onIndexChange={setActive}
          label={label}
          onClosed={() => setOrigin(null)}
        />
      )}
    </div>
  );
}
