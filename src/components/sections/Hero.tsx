'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { gsap, useGSAP } from '@/lib/gsap';
import { hasFinePointer, prefersReducedMotion } from '@/lib/motion';
import { onIntroDone } from '@/lib/intro';
import { SITE } from '@/lib/data/site';
import HeroTitle, { HERO_NAME_COLUMNS, HeroTitleFrame } from '@/components/ui/HeroTitle';

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const photoWrapperRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const section = sectionRef.current;
      if (!section || !contextSafe) return;

      const isMobile = window.innerWidth < 640;
      const letterSlots = gsap.utils.toArray<HTMLElement>('.hero-letter-slot');

      gsap.set(imageRef.current, { objectPosition: isMobile ? '47% 30%' : '47% 50%' });
      gsap.set('.hero-photo-fade', { opacity: 0 });

      /* ------------------------------------------------------------
         1. SCROLL: nama terbang ke atas, foto membesar jadi layar penuh
         ------------------------------------------------------------ */
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: isMobile ? '+=100%' : '+=130%',
          scrub: 0.6,
          pin: true,
          anticipatePin: 1,
          fastScrollEnd: true,
        },
      });

      // Huruf dikelompokkan per kolom, dihitung dari sisi kanan
      for (let col = HERO_NAME_COLUMNS - 1; col >= 0; col--) {
        const column = letterSlots.filter((slot) => Number(slot.dataset.col) === col);
        scrollTl.to(
          column,
          { y: isMobile ? -600 : -1000, opacity: 0, duration: 0.7, ease: 'power3.inOut' },
          (HERO_NAME_COLUMNS - 1 - col) * (isMobile ? 0.02 : 0.04)
        );
      }

      scrollTl
        .to(
          photoWrapperRef.current,
          {
            top: '0%',
            left: '0%',
            right: 'auto',
            bottom: 'auto',
            width: '100vw',
            height: '100svh', // svh: tetap stabil saat toolbar Safari iOS muncul/hilang
            duration: 1.2,
            ease: 'expo.inOut',
          },
          0.05
        )
        .to(
          imageRef.current,
          { objectPosition: isMobile ? '50% 30%' : '50% 25%', duration: 1.2, ease: 'expo.inOut' },
          0.05
        )
        .to('.hero-photo-fade', { opacity: 1, duration: 0.6, ease: 'power2.out' }, 0.6)
        .to('.hero-indicator-slot', { opacity: 0, y: -20, duration: 0.2 }, 0);

      if (prefersReducedMotion()) return;

      /* ------------------------------------------------------------
         2. INTRO: dijalankan begitu tirai Preloader mulai terangkat
         ------------------------------------------------------------ */
      gsap.set('.hero-letter', { yPercent: 60, opacity: 0 });
      gsap.set('.hero-indicator', { opacity: 0 });
      gsap.set(photoWrapperRef.current, { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(imageRef.current, { scale: 1.25 });

      const removeIntroListener = onIntroDone(
        contextSafe(() => {
          gsap
            .timeline({ delay: 0.25 })
            .to('.hero-letter', { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.04, ease: 'power4.out' })
            .to(
              photoWrapperRef.current,
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.out', clearProps: 'clipPath' },
              0.2
            )
            .to(imageRef.current, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0.2)
            .to('.hero-indicator', { opacity: 1, duration: 0.8, ease: 'power2.out' }, 0.9);
        })
      );

      /* ------------------------------------------------------------
         3. KURSOR: huruf nama menghindar halus dari kursor, lalu kembali dengan pegas
         ------------------------------------------------------------ */
      if (!hasFinePointer()) return removeIntroListener;

      const letters = gsap.utils.toArray<HTMLElement>('.hero-letter');
      const movers = letters.map((letter) => ({
        // Jarak diukur dari slotnya (yang tidak ikut terdorong), jadi huruf tidak "lari" lalu kembali bergetar
        slot: letter.parentElement as HTMLElement,
        x: gsap.quickTo(letter, 'x', { duration: 0.7, ease: 'power3.out' }),
        y: gsap.quickTo(letter, 'y', { duration: 0.7, ease: 'power3.out' }),
        rotate: gsap.quickTo(letter, 'rotation', { duration: 0.9, ease: 'power3.out' }),
      }));

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        for (const m of movers) {
          const r = m.slot.getBoundingClientRect();
          const dx = r.left + r.width / 2 - e.clientX;
          const dy = r.top + r.height / 2 - e.clientY;
          const reach = r.height * 1.1;
          const d = Math.hypot(dx, dy);
          const force = d < reach ? (1 - d / reach) ** 2 : 0;
          const push = force * r.height * 0.22;
          m.x(d ? (dx / d) * push : 0);
          m.y(d ? (dy / d) * push : 0);
          m.rotate(d ? (dx / d) * force * 8 : 0);
        }
      };
      const onLeave = () => movers.forEach((m) => (m.x(0), m.y(0), m.rotate(0)));

      section.addEventListener('pointermove', onMove);
      section.addEventListener('pointerleave', onLeave);

      return () => {
        removeIntroListener();
        section.removeEventListener('pointermove', onMove);
        section.removeEventListener('pointerleave', onLeave);
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative h-svh w-full overflow-hidden bg-neutral-950 text-white select-none"
    >
      <HeroTitleFrame>
        <HeroTitle />

        <div className="hero-indicator-slot absolute bottom-[calc(2rem+env(safe-area-inset-bottom))] left-6 sm:bottom-[calc(3rem+env(safe-area-inset-bottom))] sm:left-12 z-30">
          <div className="hero-indicator flex flex-row items-center gap-3">
            <div className="w-4 h-7 border-[1.5px] border-neutral-400 rounded-full flex justify-center pt-1 opacity-80">
              <div className="w-1 h-1.5 bg-white rounded-full animate-bounce" />
            </div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">Scroll</span>
          </div>
        </div>
      </HeroTitleFrame>

      <div
        ref={photoWrapperRef}
        className="absolute bottom-24 right-6 z-10 w-32 h-48 sm:w-48 sm:h-64 md:w-64 md:h-88 sm:bottom-16 sm:right-12 md:bottom-20 md:right-16 overflow-hidden shadow-2xl border border-white/10 will-change-[width,height,top,left]"
      >
        <Image
          ref={imageRef}
          src="/images/pp.png"
          alt={SITE.name}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover contrast-105 brightness-95"
        />
        <div className="hero-photo-fade pointer-events-none absolute inset-x-0 bottom-0 h-40 sm:h-56 z-20 bg-linear-to-t from-neutral-950 via-neutral-950/90 to-transparent" />
      </div>
    </section>
  );
}
