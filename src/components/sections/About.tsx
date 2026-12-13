'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap, useGSAP } from '@/lib/gsap';
import { EASE_LUX } from '@/lib/motion';
import { ABOUT_TEXT, FOCUS_AREAS } from '@/lib/data/about';
import { cn } from '@/lib/utils';
import HairlineFigure from '@/components/illustrations/HairlineFigure';

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeArea = FOCUS_AREAS[activeIndex];

  useGSAP(
    () => {
      gsap.fromTo(
        '.about-tag',
        { opacity: 0, y: 15 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' },
        }
      );

      // Teks menyala huruf demi huruf mengikuti scroll
      gsap.to('.reveal-char', {
        opacity: 1,
        stagger: 0.05,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          end: 'center 40%',
          scrub: true,
        },
      });

      gsap.fromTo(
        '.focus-row',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.focus-list', start: 'top 80%' },
        }
      );

      gsap.fromTo(
        '.focus-panel',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.focus-panel', start: 'top 85%' },
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="about-section"
      className="relative z-30 min-h-svh w-full bg-neutral-950 text-white px-6 py-28 md:px-16 flex flex-col justify-center overflow-hidden"
    >
      <div className="relative z-10 mx-auto max-w-7xl w-full space-y-16 md:space-y-24">
        <div className="about-tag flex items-center justify-between border-b border-neutral-800 pb-5 font-mono text-[10px] sm:text-xs tracking-[0.25em] text-neutral-500 uppercase">
          <span>/ Profile</span>
          <span>Index 01</span>
        </div>

        {/* Dua kolom proporsional (bukan 12 kolom): 11 celah gap-24 lebih lebar dari layar 1024px dan membuat kolom kanan meluber */}
        <div className="grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-12 lg:gap-24 items-start">
          <div>
            <h2 className="text-2xl sm:text-4xl md:text-[2.5rem] font-light tracking-tight leading-[1.35] text-justify">
              {ABOUT_TEXT.split(' ').map((word, wordIndex) => (
                <span key={wordIndex}>
                  <span className="inline-block">
                    {word.split('').map((char, charIndex) => (
                      <span key={charIndex} className="reveal-char opacity-20">
                        {char}
                      </span>
                    ))}
                  </span>{' '}
                </span>
              ))}
            </h2>
          </div>

          {/* Daftar bidang: klik untuk mengganti ilustrasi & deskripsi di bawah */}
          <div className="focus-list flex flex-col pt-8 lg:pt-0">
            {FOCUS_AREAS.map((area, index) => {
              const isActive = index === activeIndex;

              return (
                <div key={area.title} className="focus-row">
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveIndex(index)}
                    className={cn(
                      'flex w-full items-baseline gap-5 border-t border-neutral-800 py-5 text-left cursor-pointer transition-colors duration-300',
                      index === FOCUS_AREAS.length - 1 && 'border-b',
                      isActive ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'
                    )}
                  >
                    <span className="font-mono text-[10px] tracking-[0.2em]">0{index + 1}</span>
                    <span className="text-xl sm:text-2xl font-light tracking-tight">{area.title}</span>
                    <span
                      className={cn(
                        'ml-auto h-1.5 w-1.5 self-center rounded-full bg-white transition-opacity duration-300',
                        isActive ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Deskripsi & ilustrasi bidang yang sedang dipilih */}
        <div className="focus-panel grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-10 lg:gap-16 items-center">
          <div className="min-h-36">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeArea.title}
                className="space-y-5"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: EASE_LUX }}
              >
                <p className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.25em] text-neutral-500">
                  0{activeIndex + 1} / {activeArea.title}
                </p>
                <p className="text-xl sm:text-2xl md:text-3xl font-light tracking-tight leading-[1.35] text-neutral-200">
                  {activeArea.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="min-w-0">
            {/* Figure interaktif: gerakkan mouse di atasnya. `key` memasang ulang figure saat bidang berganti */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeArea.figure}
                className="mx-auto w-full max-w-2xl"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.35, ease: EASE_LUX }}
              >
                <HairlineFigure type={activeArea.figure} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
