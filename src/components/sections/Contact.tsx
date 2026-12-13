'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { gsap, useGSAP } from '@/lib/gsap';
import { CONTACT_CHANNELS, SITE } from '@/lib/data/site';
import { cn } from '@/lib/utils';
import ArrowLink from '@/components/ui/ArrowLink';

// Data peta cukup besar (~180 KB), jadi dimuat terpisah dari bundle utama
const WorldMap = dynamic(() => import('./contact/WorldMap'), { ssr: false });

const MAP_ASPECT_PERCENT = (460 / 1000) * 100;

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredChannel, setHoveredChannel] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
    } catch {
      // Clipboard ditolak (mis. bukan HTTPS): buka aplikasi email sebagai gantinya
      window.location.href = `mailto:${SITE.email}`;
      return;
    }
    setCopied(true);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  useGSAP(
    () => {
      gsap.fromTo(
        '.contact-line',
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1.1,
          stagger: 0.12,
          ease: 'power4.out',
          scrollTrigger: { trigger: '.contact-headline', start: 'top 85%' },
        }
      );

      gsap.utils.toArray<HTMLElement>('.contact-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%' },
          }
        );
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative bg-neutral-950 text-neutral-100 w-full overflow-hidden"
    >
      <div className="w-full px-6 md:px-16 pt-16 pb-24 min-h-svh space-y-16 md:space-y-20">
        <div className="contact-reveal flex items-baseline justify-between border-b border-neutral-900 pb-5">
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-light tracking-tighter text-white">Contact</h2>
          <span className="font-mono text-xs text-neutral-500 tracking-widest uppercase">04 / Collaboration</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <h3 className="contact-headline text-4xl sm:text-6xl md:text-[5.5rem] lg:text-[6.5rem] font-light tracking-tighter text-white uppercase leading-[0.9]">
              {['Available', 'Worldwide.'].map((line) => (
                <span key={line} className="block overflow-hidden">
                  <span className="contact-line block will-change-transform">{line}</span>
                </span>
              ))}
            </h3>
          </div>
          <div className="contact-reveal lg:col-span-4 pb-1">
            <p className="text-sm md:text-base font-light text-neutral-400 leading-relaxed max-w-sm">
              Open to project collaboration, technical work, and research.
            </p>
          </div>
        </div>

        {/* Peta dunia interaktif */}
        <div className="contact-reveal relative w-full" style={{ paddingTop: `${MAP_ASPECT_PERCENT}%` }}>
          <WorldMap />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 pt-12 items-start border-t border-neutral-900">
          {/* Email langsung */}
          <div className="contact-reveal lg:col-span-5 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <span className="font-mono text-[10px] text-neutral-500 uppercase tracking-[0.25em] block">
                Email
              </span>
              <p className="text-base sm:text-lg font-light text-neutral-300 leading-relaxed max-w-sm">
                Have a project, a question, or an idea? Send me a message.
              </p>

              {/* Alamat email: satu klik untuk menyalin. Teksnya bergulir ke "Copied to clipboard" lalu kembali. */}
              <button
                type="button"
                onClick={copyEmail}
                data-cursor-label="Copy"
                aria-label={`Copy email address ${SITE.email}`}
                className="group relative block max-w-full text-left cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-neutral-500"
              >
                <span className="relative block overflow-hidden text-xl sm:text-2xl lg:text-[1.65rem] font-light tracking-tight leading-[1.3]">
                  <span
                    className={cn(
                      'block wrap-anywhere text-neutral-100 transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)]',
                      copied && '-translate-y-full'
                    )}
                  >
                    {SITE.email}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      'absolute inset-x-0 top-full block text-neutral-400 transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)]',
                      copied && '-translate-y-full'
                    )}
                  >
                    Copied to clipboard
                  </span>
                </span>
                <span
                  aria-hidden
                  className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 bg-neutral-100 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                />
              </button>
              <span aria-live="polite" className="sr-only">
                {copied ? 'Email address copied to clipboard' : ''}
              </span>
            </div>

            <div>
              <ArrowLink href={`mailto:${SITE.email}`} label="Send a Message" />
            </div>
          </div>

          {/* Kanal sosial */}
          <div className="contact-reveal lg:col-span-7 flex flex-col">
            {CONTACT_CHANNELS.map((channel, index) => {
              const isHovered = hoveredChannel === index;
              const isDimmed = hoveredChannel !== null && !isHovered;

              return (
                <a
                  key={channel.name}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => setHoveredChannel(index)}
                  onMouseLeave={() => setHoveredChannel(null)}
                  className={cn(
                    'group relative flex items-baseline justify-between py-5 md:py-6 border-b border-neutral-900/80 transition-opacity duration-300',
                    isDimmed ? 'opacity-25' : 'opacity-100'
                  )}
                >
                  <span className="text-xl sm:text-3xl md:text-4xl font-light tracking-tight text-neutral-300 transition-all duration-300 group-hover:text-white group-hover:translate-x-2">
                    {channel.name}
                  </span>

                  <div className="flex items-center gap-4">
                    <span className="hidden sm:inline font-mono text-xs text-neutral-500 transition-colors duration-300 group-hover:text-neutral-300">
                      {channel.role}
                    </span>
                    <span className="font-mono text-xs text-neutral-600 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-white">
                      ↗
                    </span>
                  </div>

                  <span
                    className={cn(
                      'absolute -bottom-px left-0 w-full h-px bg-white origin-left transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      isHovered ? 'scale-x-100' : 'scale-x-0'
                    )}
                  />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
