'use client';

import { useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { gsap, useGSAP } from '@/lib/gsap';
import { NAV_LINKS, SITE, SOCIAL_LINKS, type SocialId } from '@/lib/data/site';
import LiveClock from '@/components/ui/LiveClock';

const SOCIAL_ICONS: Record<SocialId, React.ReactNode> = {
  github: (
    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  ),
  linkedin: (
    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.6 1.6 0 0 0-1.6 1.6 1.6 1.6 0 0 0 1.6 1.6 1.6 1.6 0 0 0 1.6-1.6 1.6 1.6 0 0 0-1.6-1.6Z" />
    </svg>
  ),
  email: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
};

// Jarak tiap garis ikon menu dari tengah (px): normal dan saat di-hover
const LINE_GAP = 3.5;
const LINE_GAP_HOVER = 5;

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const lenis = useLenis();

  const rootRef = useRef<HTMLDivElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);

  // Timeline buka/tutup menu dibuat sekali, lalu dimainkan maju/mundur
  const { contextSafe } = useGSAP(
    () => {
      // Jarak kedua garis ikon menu diatur GSAP saja, supaya tidak bertabrakan dengan class CSS
      gsap.set('.menu-line-top', { y: -LINE_GAP });
      gsap.set('.menu-line-bottom', { y: LINE_GAP });

      menuTl.current = gsap
        .timeline({
          paused: true,
          onReverseComplete: () => gsap.set('.menu-overlay', { display: 'none' }),
        })
        .set('.menu-overlay', { display: 'block' }, 0)
        // Dua garis bertumpuk di tengah membentuk tanda silang
        .to('.menu-line-top', { y: 0, rotate: 45, duration: 0.4, ease: 'power3.inOut' }, 0)
        .to('.menu-line-bottom', { y: 0, rotate: -45, duration: 0.4, ease: 'power3.inOut' }, 0)
        .fromTo(
          '.menu-panel',
          { yPercent: -100 },
          { yPercent: 0, duration: 0.7, ease: 'power4.out', force3D: true },
          0
        )
        .fromTo(
          '.menu-link-text',
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'power3.out', force3D: true },
          0.25
        )
        .fromTo(
          '.menu-meta',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.04, ease: 'power2.out', force3D: true },
          0.35
        );
    },
    { scope: rootRef }
  );

  useEffect(() => {
    const tl = menuTl.current;
    if (!tl) return;

    if (isOpen) {
      lenis?.stop();
      tl.timeScale(1).play();
    } else {
      lenis?.start();
      tl.timeScale(2.4).reverse();
    }
  }, [isOpen, lenis]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const spreadLines = contextSafe((offset: number) => {
    if (isOpen) return;
    gsap.to('.menu-line-top', { y: -offset, duration: 0.2, ease: 'power2.out' });
    gsap.to('.menu-line-bottom', { y: offset, duration: 0.2, ease: 'power2.out' });
  });

  const handleNavClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    setIsOpen(false);
    // Scroll harus aktif lagi sebelum Lenis bisa bergerak ke section tujuan
    lenis?.start();
    lenis?.scrollTo(href, { duration: 1.6 });
  };

  return (
    <div ref={rootRef}>
      {/* Header Bar */}
      <header className="fixed top-0 left-0 w-full z-50 px-6 md:px-16 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6 sm:pt-[max(2rem,env(safe-area-inset-top))] sm:pb-8 flex justify-between items-center mix-blend-difference text-white pointer-events-none">
        <a href="#hero" className="group font-mono text-xs sm:text-sm tracking-widest uppercase font-light pointer-events-auto">
          <span className="inline-block transition-transform duration-500 ease-out group-hover:translate-x-1.5">
            {SITE.monogram}
          </span>
        </a>

        <button
          onClick={() => setIsOpen(!isOpen)}
          onMouseEnter={() => spreadLines(LINE_GAP_HOVER)}
          onMouseLeave={() => spreadLines(LINE_GAP)}
          className="relative flex h-11 w-11 items-center justify-center focus:outline-none pointer-events-auto cursor-pointer"
          aria-label="Toggle Menu"
          aria-expanded={isOpen}
        >
          <span className="menu-line-top absolute top-1/2 left-1/2 -translate-x-1/2 block h-[1.5px] w-6 bg-white origin-center will-change-transform" />
          <span className="menu-line-bottom absolute top-1/2 left-1/2 -translate-x-1/2 block h-[1.5px] w-6 bg-white origin-center will-change-transform" />
        </button>
      </header>

      {/* Overlay Panel */}
      <div className="menu-overlay fixed inset-0 z-40 hidden pointer-events-auto h-svh w-screen bg-transparent">
        <div
          data-lenis-prevent
          className="menu-panel relative w-full h-full bg-neutral-950 will-change-transform overflow-y-auto overflow-x-hidden"
        >
          <div className="relative z-10 flex flex-col min-h-full w-full px-6 md:px-16 pt-28 sm:pt-36 pb-8 justify-between">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center flex-1 w-full my-auto">
              {/* Navigasi utama */}
              <nav className="lg:col-span-8 flex flex-col w-full group/nav">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className="group flex items-start gap-4 md:gap-8 py-1.5 md:py-2 transition-opacity duration-300 hover:opacity-100! group-hover/nav:opacity-25"
                  >
                    <span className="menu-meta font-mono text-[10px] md:text-xs mt-2.5 md:mt-4 text-neutral-500 transition-colors duration-300 group-hover:text-neutral-300">
                      {link.code}
                    </span>
                    <div className="overflow-hidden pb-1 pr-2">
                      {/* Span luar dianimasikan GSAP; transisi hover CSS ada di span dalam */}
                      <span className="menu-link-text block">
                        <span className="block text-[clamp(2.2rem,5vw,5rem)] leading-[1.1] font-light tracking-tight text-neutral-300 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3 group-hover:text-white">
                          {link.label}
                        </span>
                      </span>
                    </div>
                  </a>
                ))}
              </nav>

              {/* Meta & sosial */}
              <div className="lg:col-span-4 flex flex-row lg:flex-col justify-between lg:justify-center w-full gap-8 lg:gap-14 lg:pl-8 border-t lg:border-t-0 border-neutral-900 pt-6 lg:pt-0">
                <div className="menu-meta space-y-2">
                  <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                    Local Time
                  </p>
                  <p className="text-base sm:text-lg tracking-tight text-neutral-200">
                    <LiveClock className="font-light" />{' '}
                    <span className="text-neutral-500 text-xs ml-1">{SITE.timeZoneLabel}</span>
                  </p>
                </div>

                <div className="menu-meta space-y-3">
                  <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                    Socials
                  </p>
                  <div className="flex flex-col gap-3 font-mono text-xs sm:text-sm">
                    {SOCIAL_LINKS.map((item) => (
                      <a
                        key={item.id}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-3 w-fit text-neutral-400 transition-colors duration-300 hover:text-white"
                      >
                        <span className="text-neutral-500 transition-colors duration-300 group-hover:text-white">
                          {SOCIAL_ICONS[item.id]}
                        </span>

                        <span className="relative block overflow-hidden h-[1.25em]">
                          <span className="block transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
                            {item.label}
                          </span>
                          <span
                            aria-hidden
                            className="absolute inset-0 block translate-y-full transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 text-white"
                          >
                            {item.label}
                          </span>
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="menu-meta flex w-full items-center justify-between font-mono text-[9px] md:text-[10px] uppercase tracking-widest text-neutral-600 border-t border-neutral-900 pt-5 mt-8">
              <span>Jakarta, Indonesia</span>
              <span>2026</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
