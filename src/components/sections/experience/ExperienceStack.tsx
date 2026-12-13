'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image, { getImageProps } from 'next/image';
import { motion } from 'framer-motion';
import { prefersReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { DocumentationItem } from '@/lib/data/experiences';
import GalleryLightbox, { type Rect } from './GalleryLightbox';

// Sudut & geser vertikal tiap foto saat tergeletak: tidak beraturan, tapi selalu sama di setiap kunjungan
const TILT = [-5, 3.5, -2, 4.5, -3.5, 2, -4, 3];
const JITTER = [5, -4, 7, -6, 3, -7, 6, -3];
// Foto yang dipilih: naik sedikit, tegak, sedikit membesar
const LIFT = -20;
const LIFT_SCALE = 1.05;
const TAP_SLOP = 8;
// Foto baru dibagikan ke meja setelah akordion selesai membuka (durasinya 0.6s), supaya animasi tinggi
// akordion tidak ikut menanggung pemuatan, decode & filter foto
const DEAL_AFTER_MS = 650;
const DEAL_STAGGER = 0.07;
const SIZES = '(min-width: 768px) 520px, 75vw';

interface Props {
  docs: DocumentationItem[];
  /** Nama instansi, untuk label aksesibilitas */
  label: string;
}

interface Layout {
  width: number;
  /** Semua foto setinggi ini; lebarnya mengikuti rasio aslinya, jadi tidak ada yang terpotong */
  cardH: number;
  widths: number[];
  /** Titik tengah tiap foto saat tergeletak */
  centres: number[];
  part: number;
}

function layoutFor(width: number, ratios: number[]): Layout {
  const n = ratios.length;
  const small = width < 640;
  const cardH = Math.min(width * (small ? 0.62 : 0.44), 380) * 0.75;
  const widths = ratios.map((r) => Math.min(cardH * r, width * 0.72));
  const mean = widths.reduce((a, b) => a + b, 0) / Math.max(n, 1);
  // Jarak antar titik tengah: tumpang-tindih secukupnya, tak pernah lebih dari separuh lebar rata-rata foto
  const span = n > 1 ? width - widths[0] / 2 - widths[n - 1] / 2 : 0;
  const gap = n > 1 ? Math.max(0, Math.min(span / (n - 1), mean * 0.55)) : 0;
  const total = n ? widths[0] / 2 + gap * (n - 1) + widths[n - 1] / 2 : 0;
  const start = (width - total) / 2 + (n ? widths[0] / 2 : 0);
  const centres = widths.map((_, i) => start + i * gap);
  const part = Math.min(Math.max(mean * 0.2, 24), 72);
  return { width, cardH, widths, centres, part };
}

/** Pose foto ke-i, dengan foto ke-h terangkat (h = null: semua tergeletak) */
function pose(i: number, h: number | null, L: Layout) {
  const restX = L.centres[i] - L.widths[i] / 2;
  if (h === null) return { x: restX, y: JITTER[i % JITTER.length], rotate: TILT[i % TILT.length], scale: 1, opacity: 1 };
  if (i === h) return { x: restX, y: LIFT, rotate: 0, scale: LIFT_SCALE, opacity: 1 };
  // Tetangga menyingkir menjauhi foto yang terangkat, makin jauh makin sedikit
  const d = Math.abs(i - h);
  const push = Math.sign(i - h) * L.part * Math.exp(-(d - 1) * 0.8);
  return { x: restX + push, y: JITTER[i % JITTER.length], rotate: TILT[i % TILT.length] * 0.6, scale: 1, opacity: 1 };
}

/** Pose sebelum dibagikan: semua foto bertumpuk rapi di tengah, sedikit lebih rendah & transparan */
function pilePose(L: Layout, i: number) {
  return { x: L.width / 2 - L.widths[i] / 2, y: 36, rotate: 0, scale: 0.94, opacity: 0 };
}

/** Rasio asli tiap foto. Dimuat lewat URL yang sama persis dengan <Image> di kartu (srcset & sizes yang sama),
 *  jadi browser memakai ulang hasil unduhannya, bukan mengunduh dua kali. */
function probeRatios(docs: DocumentationItem[]) {
  return Promise.all(
    docs.map(
      (doc) =>
        new Promise<number>((resolve) => {
          const { props } = getImageProps({ src: doc.image, alt: '', fill: true, sizes: SIZES });
          const img = new window.Image();
          img.decoding = 'async';
          if (props.sizes) img.sizes = props.sizes;
          if (props.srcSet) img.srcset = props.srcSet;
          img.onload = () => resolve(img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 4 / 3);
          img.onerror = () => resolve(4 / 3);
          img.src = props.src;
        })
    )
  );
}

// Galeri "tumpukan": foto-foto tergeletak menyebar seperti kipas kartu, sedikit miring, monokrom.
// Foto di bawah kursor terangkat, tegak & berwarna; tetangganya menyingkir, menyebar dari kursor.
// Klik / tap membuka lightbox, dan saat ditutup foto kembali ke tempatnya di tumpukan.
export default function ExperienceStack({ docs, label }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [opened, setOpened] = useState<{ index: number; origin: HTMLElement } | null>(null);
  const press = useRef<{ x: number; moved: boolean } | null>(null);
  // dealt: foto sudah dibagikan ke meja; dealing: animasi pembagian masih berjalan (pakai jeda bertahap)
  const [dealt, setDealt] = useState(false);
  const [dealing, setDealing] = useState(false);
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set());
  // Rasio asli tiap foto; sebelum diketahui, foto belum dibagikan (tinggi galeri sudah dipesan sejak awal)
  const [ratios, setRatios] = useState<number[] | null>(null);
  const n = docs.length;
  const L = layoutFor(width || 1, ratios ?? docs.map(() => 4 / 3));

  useEffect(() => {
    let alive = true;
    probeRatios(docs).then((r) => {
      if (alive) setRatios(r);
    });
    return () => {
      alive = false;
    };
  }, [docs]);

  // Diukur sebelum browser menggambar, supaya tinggi galeri sudah benar saat akordion menghitung tinggi tujuannya
  // (sebelumnya tinggi baru muncul setelah frame pertama, dan akordion "melompat" di akhir animasinya)
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Bagikan foto saat akordion sudah selesai membuka DAN galerinya terlihat di layar
  useEffect(() => {
    const el = boxRef.current;
    if (!el || dealt || !ratios) return;
    let waited = false;
    let visible = false;
    const deal = () => {
      if (!waited || !visible) return;
      setDealt(true);
      setDealing(true);
    };
    const timer = window.setTimeout(() => {
      waited = true;
      deal();
    }, prefersReducedMotion() ? 0 : DEAL_AFTER_MS);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      deal();
    }, { threshold: 0.2 });
    io.observe(el);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, [dealt, ratios]);

  useEffect(() => {
    if (!dealing) return;
    const timer = window.setTimeout(() => setDealing(false), (DEAL_STAGGER * n + 0.9) * 1000);
    return () => window.clearTimeout(timer);
  }, [dealing, n]);

  /** Foto yang pusatnya (saat tergeletak) paling dekat ke kursor: dihitung dari pose diam, bukan pose di layar,
   *  supaya foto yang bergeser tidak "lari" dari bawah kursor */
  const pick = (clientX: number) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r || n === 0) return null;
    const x = clientX - r.left;
    let best = 0;
    for (let i = 1; i < n; i++) {
      if (Math.abs(L.centres[i] - x) < Math.abs(L.centres[best] - x)) best = i;
    }
    return best;
  };

  const open = (index: number) => {
    const origin = cardRefs.current[index];
    if (origin) setOpened({ index, origin });
  };

  const findFrame = useCallback((index: number) => cardRefs.current[index] ?? null, []);

  // Tempat foto mendarat saat lightbox ditutup: pose terangkat foto itu (tegak, tanpa miring),
  // dihitung langsung supaya tepat walau kartunya masih bergerak menuju pose tersebut
  const rectFor = useCallback(
    (index: number): Rect | null => {
      const r = boxRef.current?.getBoundingClientRect();
      if (!r) return null;
      const p = pose(index, index, L);
      const w = L.widths[index] * p.scale;
      const h = L.cardH * p.scale;
      return { left: r.left + p.x - (w - L.widths[index]) / 2, top: r.top + 28 + p.y - (h - L.cardH) / 2, width: w, height: h };
    },
    [L]
  );

  if (n === 0) return null;
  const quick = typeof window !== 'undefined' && prefersReducedMotion();

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
      <div className="hidden md:block md:col-span-1" />
      <div className="md:col-span-8">
        <div
          ref={boxRef}
          role="group"
          aria-label={`${label}: ${n} photos`}
          onPointerMove={(e) => {
            if (e.pointerType === 'mouse') return setHover(pick(e.clientX));
            if (!press.current) return;
            if (Math.abs(e.clientX - press.current.x) > TAP_SLOP) press.current.moved = true;
            setHover(pick(e.clientX));
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse' && !opened) setHover(null);
          }}
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse') return;
            press.current = { x: e.clientX, moved: false };
            setHover(pick(e.clientX));
          }}
          onPointerUp={(e) => {
            if (e.pointerType === 'mouse') return;
            const tapped = press.current && !press.current.moved;
            press.current = null;
            const h = pick(e.clientX);
            if (tapped && h !== null) open(h);
            else setHover(null);
          }}
          onPointerCancel={() => {
            press.current = null;
            setHover(null);
          }}
          className="relative w-full select-none touch-pan-y"
          style={{ height: width ? L.cardH + 56 : undefined }}
        >
          {width > 0 &&
            dealt &&
            ratios &&
            docs.map((doc, i) => {
              const p = pose(i, hover, L);
              const lifted = hover === i;
              return (
                <motion.div
                  key={`${i}-${doc.image}`}
                  className="absolute left-0 top-7 will-change-transform"
                  style={{ width: L.widths[i], height: L.cardH, zIndex: hover === null ? i : n - Math.abs(i - hover) }}
                  initial={pilePose(L, i)}
                  animate={p}
                  transition={
                    quick
                      ? { duration: 0 }
                      : {
                          type: 'spring',
                          stiffness: 240,
                          damping: 24,
                          mass: 0.9,
                          delay: dealing ? i * DEAL_STAGGER : hover === null ? 0 : Math.abs(i - hover) * 0.035,
                          opacity: { duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: dealing ? i * DEAL_STAGGER : 0 },
                        }
                  }
                >
                  <div
                    ref={(el) => {
                      cardRefs.current[i] = el;
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Open photo ${i + 1} of ${n}: ${doc.caption}`}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    onClick={(e) => {
                      const type = (e.nativeEvent as PointerEvent).pointerType;
                      if (type && type !== 'mouse') return;
                      open(i);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        open(i);
                      }
                    }}
                    className={cn(
                      'relative h-full w-full overflow-hidden rounded-md bg-neutral-900 cursor-pointer outline-none',
                      // Bayangan ringan saat tergeletak; yang dalam hanya untuk satu foto yang terangkat
                      'transition-shadow duration-700',
                      lifted ? 'shadow-[0_32px_64px_-24px_rgba(0,0,0,0.95)]' : 'shadow-[0_10px_22px_-14px_rgba(0,0,0,0.85)]'
                    )}
                  >
                    <Image
                      src={doc.image}
                      alt={doc.caption}
                      fill
                      sizes={SIZES}
                      draggable={false}
                      data-doc-index={i}
                      onLoad={() => setLoaded((prev) => new Set(prev).add(i))}
                      className={cn(
                        'object-cover transition-[filter,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]',
                        loaded.has(i) ? 'opacity-100' : 'opacity-0',
                        lifted ? 'grayscale-0 brightness-100' : 'grayscale brightness-[0.62]'
                      )}
                    />
                  </div>
                </motion.div>
              );
            })}
        </div>
      </div>

      {opened && (
        <GalleryLightbox
          docs={docs}
          startIndex={opened.index}
          origin={opened.origin}
          findFrame={findFrame}
          rectFor={rectFor}
          onIndexChange={setHover}
          label={label}
          onClosed={() => {
            setOpened(null);
          }}
        />
      )}
    </div>
  );
}
