'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { gsap } from '@/lib/gsap';
import { EASE_LUX, prefersReducedMotion } from '@/lib/motion';
import type { DocumentationItem } from '@/lib/data/experiences';

interface Props {
  docs: DocumentationItem[];
  startIndex: number;
  /** Bingkai foto di strip tempat lightbox "terbang keluar" */
  origin: HTMLElement;
  /** Bingkai foto ke-i yang sedang terlihat, tempat lightbox "pulang" saat ditutup */
  findFrame: (index: number) => HTMLElement | null;
  /** Posisi mendarat foto ke-i saat ditutup, jika berbeda dari kotak bingkainya sekarang (mis. kartu miring
   *  yang akan tegak kembali). Tanpa ini, kotak bingkai saat itu yang dipakai. */
  rectFor?: (index: number) => Rect | null;
  /** Dipanggil saat foto di lightbox berganti (dan saat ditutup), supaya galeri asal ikut menyorot foto yang sama */
  onIndexChange?: (index: number) => void;
  label: string;
  onClosed: () => void;
}

export type Rect = { left: number; top: number; width: number; height: number };

const THUMB_RADIUS = 8;
const OPEN_RADIUS = 6;

const rectOf = (el: HTMLElement): Rect => {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
};

/** Gambar foto ke-i di dalam bingkai (bingkai bisa berisi beberapa foto bertumpuk) */
const imgOf = (frame: HTMLElement | null, index: number) =>
  frame?.querySelector<HTMLImageElement>(`img[data-doc-index="${index}"]`) ?? frame?.querySelector('img') ?? null;

/** Rasio asli foto ke-i, dibaca dari gambar yang sudah dimuat di bingkainya (4:3 jika belum ada) */
const ratioOf = (frame: HTMLElement | null, index: number) => {
  const img = imgOf(frame, index);
  return img && img.naturalWidth ? img.naturalWidth / img.naturalHeight : 4 / 3;
};

/** Posisi foto saat terbuka: sebesar mungkin di tengah layar, menyisakan ruang untuk keterangan di atas & bawah */
function fitRect(ratio: number): Rect {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const small = vw < 640;
  const maxW = Math.min(vw * (small ? 0.9 : 0.78), 1320);
  const maxH = vh * (small ? 0.6 : 0.7);
  let width = maxW;
  let height = width / ratio;
  if (height > maxH) {
    height = maxH;
    width = height * ratio;
  }
  return { left: (vw - width) / 2, top: (vh - height) / 2 - (small ? 10 : 6), width, height };
}

// Lightbox dengan transisi "shared element": foto terbang dari bingkainya di strip ke tengah layar,
// dan saat ditutup menyusut kembali tepat ke bingkai yang sama (atau salinan foto itu yang terlihat).
export default function GalleryLightbox({ docs, startIndex, origin, findFrame, rectFor, onIndexChange, label, onClosed }: Props) {
  const [index, setIndex] = useState(startIndex);
  const boxRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const ratioRef = useRef(ratioOf(origin, startIndex));
  const closingRef = useRef(false);
  // Gambar kecil yang sudah dimuat di strip: tampil seketika selama terbang, versi besar menyusul di atasnya
  const [thumbSrc] = useState(() => imgOf(origin, startIndex)?.currentSrc ?? '');
  const lenis = useLenis();
  const doc = docs[index];
  const many = docs.length > 1;

  // Buka: bingkai asal disembunyikan, foto terbang dari posisinya ke tengah, latar & keterangan menyusul
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const quick = prefersReducedMotion();
    lenis?.stop();
    gsap.set(origin, { opacity: 0 });
    gsap.set(box, { ...rectOf(origin), borderRadius: THUMB_RADIUS });

    const tl = gsap.timeline();
    tl.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: quick ? 0 : 0.7, ease: 'power2.out' }, 0)
      .to(box, { ...fitRect(ratioRef.current), borderRadius: OPEN_RADIUS, duration: quick ? 0 : 1, ease: 'expo.inOut' }, 0)
      .fromTo(
        chromeRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: quick ? 0 : 0.7, ease: 'power3.out' },
        quick ? 0 : 0.55
      );
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      tl.kill();
    };
    // sekali saat dibuka
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tutup: keterangan & latar memudar, foto menyusut kembali ke bingkai yang sedang terlihat
  const close = useCallback(() => {
    const box = boxRef.current;
    if (closingRef.current || !box) return;
    closingRef.current = true;
    const quick = prefersReducedMotion();
    onIndexChange?.(index);
    const target = findFrame(index);
    const landing = target ? (rectFor?.(index) ?? rectOf(target)) : null;
    gsap.set(origin, { opacity: 1 });
    if (target) gsap.set(target, { opacity: 0 });

    const tl = gsap.timeline({
      onComplete: () => {
        if (target) gsap.set(target, { opacity: 1 });
        lenis?.start();
        onClosed();
      },
    });
    tl.to(chromeRef.current, { opacity: 0, duration: quick ? 0 : 0.25, ease: 'power2.out' }, 0)
      .to(backdropRef.current, { opacity: 0, duration: quick ? 0 : 0.8, ease: 'power2.inOut' }, quick ? 0 : 0.1)
      .to(
        box,
        landing
          ? { ...landing, borderRadius: THUMB_RADIUS, duration: quick ? 0 : 0.95, ease: 'expo.inOut' }
          : { opacity: 0, scale: 0.94, duration: quick ? 0 : 0.5, ease: 'power2.in' },
        0
      );
    (target ?? origin).closest('button')?.focus({ preventScroll: true });
  }, [findFrame, index, lenis, onClosed, onIndexChange, origin, rectFor]);

  // Foto sebelumnya / berikutnya: bingkai menyesuaikan rasio foto baru, isinya berganti dengan crossfade
  const go = useCallback(
    (step: number) => {
      if (closingRef.current || !many) return;
      const next = (index + step + docs.length) % docs.length;
      ratioRef.current = ratioOf(findFrame(next) ?? origin, next);
      setIndex(next);
      onIndexChange?.(next);
      gsap.to(boxRef.current, { ...fitRect(ratioRef.current), duration: prefersReducedMotion() ? 0 : 0.8, ease: 'expo.out' });
    },
    [docs.length, findFrame, index, many, onIndexChange, origin]
  );

  // Rasio sebenarnya diketahui setelah foto besar dimuat; bingkai menyesuaikan jika berbeda
  const onFullLoad = (img: HTMLImageElement) => {
    const ratio = img.naturalWidth / img.naturalHeight;
    if (closingRef.current || !Number.isFinite(ratio) || Math.abs(ratio - ratioRef.current) < 0.01) return;
    ratioRef.current = ratio;
    gsap.to(boxRef.current, { ...fitRect(ratio), duration: 0.8, ease: 'expo.out', overwrite: 'auto' });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    const onResize = () => {
      if (!closingRef.current) gsap.set(boxRef.current, fitRect(ratioRef.current));
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [close, go]);

  // Geser di layar sentuh untuk berpindah foto
  const swipeX = useRef<number | null>(null);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${label}, photo ${index + 1} of ${docs.length}`} className="fixed inset-0 z-70">
      <div ref={backdropRef} onClick={close} className="absolute inset-0 bg-neutral-950/92 backdrop-blur-md" />

      <div
        ref={boxRef}
        onPointerDown={(e) => { swipeX.current = e.clientX; }}
        onPointerUp={(e) => {
          if (swipeX.current === null) return;
          const dx = e.clientX - swipeX.current;
          swipeX.current = null;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }}
        className="fixed overflow-hidden bg-neutral-900 touch-pan-y will-change-transform"
      >
        {index === startIndex && thumbSrc && (
          // Gambar kecil yang sudah ada di cache; next/image tidak perlu untuk lapisan sementara ini
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumbSrc} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
        )}
        <AnimatePresence initial={false}>
          <motion.div
            key={doc.image + index}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_LUX }}
          >
            <Image
              src={doc.image}
              alt={doc.caption}
              fill
              sizes="(min-width: 640px) 80vw, 92vw"
              quality={90}
              draggable={false}
              onLoad={(e) => onFullLoad(e.currentTarget)}
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Hanya tombol tutup; foto lain lewat tombol panah keyboard atau geser jari */}
      <div
        ref={chromeRef}
        className="pointer-events-none absolute inset-x-0 top-0 flex justify-end px-6 md:px-16 pt-[max(1.5rem,env(safe-area-inset-top))]"
      >
        <button
          ref={closeRef}
          type="button"
          aria-label="Close photo"
          onClick={close}
          className="pointer-events-auto group relative flex h-10 w-10 items-center justify-center text-neutral-400 cursor-pointer transition-colors hover:text-white"
        >
          <span aria-hidden className="relative block h-4 w-4">
            <span className="absolute left-0 top-1/2 h-px w-full rotate-45 bg-current transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-135" />
            <span className="absolute left-0 top-1/2 h-px w-full -rotate-45 bg-current transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45" />
          </span>
        </button>
      </div>
    </div>,
    document.body
  );
}
