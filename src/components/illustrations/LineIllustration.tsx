'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { ILLUSTRATIONS, type IllustrationType } from './index';
import { VIEWBOX } from './shared';

// Ilustrasi garis yang "menggambar dirinya sendiri", lalu bagian-bagiannya mulai bergerak.
// Beri `key` berbeda saat `type` berganti supaya animasi gambar diputar ulang.
export default function LineIllustration({ type, className }: { type: IllustrationType; className?: string }) {
  const rootRef = useRef<SVGSVGElement>(null);
  const illustration = ILLUSTRATIONS[type];

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const pointers = gsap.utils.toArray<SVGElement>('.illo-pointer');
      const waves = gsap.utils.toArray<SVGPathElement>('.illo-wave');
      const accents = gsap.utils.toArray<SVGPathElement>('.illo-accent');
      const labels = gsap.utils.toArray<SVGTextElement>('.illo-label');

      if (prefersReducedMotion()) {
        if (pointers.length) gsap.set(pointers, { opacity: 0 });
        return;
      }

      // Tidak semua ilustrasi punya titik sinyal, gelombang, penekanan, atau label
      if (pointers.length) gsap.set(pointers, { opacity: 0 });
      if (waves.length) gsap.set(waves, { opacity: 0 });

      const tl = gsap.timeline({ paused: true });

      /* 1. Menggambar: garis utama & pelengkap, simpul, lalu penekanan dan label */
      tl.fromTo(
        '.illo-stroke',
        { drawSVG: '0%' },
        { drawSVG: '100%', duration: 0.9, ease: 'power2.inOut', stagger: { amount: 1 } },
        0
      )
        .fromTo(
          '.illo-detail',
          { drawSVG: '0%' },
          { drawSVG: '100%', duration: 0.8, ease: 'power2.inOut', stagger: { amount: 1 } },
          0.3
        )
        .fromTo(
          '.illo-node',
          { scale: 0, transformOrigin: '50% 50%' },
          { scale: 1, duration: 0.4, ease: 'back.out(2)', stagger: { amount: 0.5 } },
          0.7
        );

      if (accents.length) {
        tl.fromTo(
          accents,
          { drawSVG: '0%' },
          { drawSVG: '100%', duration: 0.9, ease: 'power2.inOut', stagger: 0.15 },
          1.4
        );
      }
      if (labels.length) {
        tl.fromTo(labels, { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.08 }, 1.4);
      }
      tl.addLabel('flow');

      /* 2. Bergerak: titik sinyal mengikuti lintasan, gelombang berdenyut dari dalam ke luar */
      pointers.forEach((pointer, index) => {
        const track = pointer.previousElementSibling as SVGPathElement;
        // Setiap titik baru muncul saat mulai berjalan di lintasannya
        const startAt = `flow+=${index * (illustration.trackDuration / pointers.length)}`;

        tl.to(pointer, { opacity: 1, duration: 0.3 }, startAt).to(
          pointer,
          {
            motionPath: { path: track, align: track, alignOrigin: [0.5, 0.5] },
            duration: illustration.trackDuration,
            ease: 'none',
            repeat: -1,
          },
          startAt
        );
      });

      waves.forEach((wave, index) => {
        // Gelombang berpasangan: dua garis dengan urutan yang sama menyala bersamaan
        const pair = Math.floor(index / 2);

        tl.to(
          wave,
          { opacity: 1, duration: 0.5, ease: 'sine.inOut', repeat: -1, yoyo: true, repeatDelay: 0.5 },
          `flow+=${pair * 0.3}`
        );
      });

      // Hanya berjalan selama ilustrasi terlihat di layar. IntersectionObserver dipakai (bukan
      // ScrollTrigger) supaya juga benar di dalam panel yang bergeser mendatar.
      const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? tl.play() : tl.pause()), {
        threshold: 0.35,
      });
      observer.observe(root);

      return () => observer.disconnect();
    },
    { scope: rootRef }
  );

  return (
    <svg
      ref={rootRef}
      viewBox={VIEWBOX}
      fill="none"
      aria-hidden
      strokeWidth={1.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('overflow-visible stroke-neutral-500', className)}
    >
      {illustration.details.map((d) => (
        <path key={d} d={d} className="illo-detail stroke-neutral-700" strokeWidth={1} />
      ))}

      {illustration.strokes.map((d) => (
        <path key={d} d={d} className="illo-stroke" />
      ))}

      {illustration.waves.map((d) => (
        <path key={d} d={d} className="illo-wave stroke-neutral-300" />
      ))}

      {illustration.nodes.map(([x, y, r]) => (
        <circle key={`${x}-${y}-${r}`} cx={x} cy={y} r={r} className="illo-node fill-neutral-950" />
      ))}

      {illustration.accents.map((d) => (
        <path key={d} d={d} className="illo-accent stroke-white" strokeWidth={1.6} />
      ))}

      {illustration.labels.map(([x, y, text]) => (
        <text
          key={text}
          x={x}
          y={y}
          className="illo-label fill-neutral-500 stroke-none font-mono text-[9px] uppercase tracking-[0.2em]"
        >
          {text}
        </text>
      ))}

      {illustration.tracks.map((d) => (
        <g key={d}>
          <path d={d} stroke="none" />
          <circle r={3.5} className="illo-pointer fill-white stroke-none" />
        </g>
      ))}
    </svg>
  );
}
