'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

interface StorySequenceProps {
  lines: string[];
  id?: string;
  className?: string;
  textClassName?: string;
}

// Jarak scroll selama section di-pin, per kalimat
const PIN_DISTANCE_PER_LINE = 85;

// Section yang di-pin: setiap kalimat muncul kata demi kata lalu menghilang seiring scroll
export default function StorySequence({ lines, id, className, textClassName }: StorySequenceProps) {
  const containerRef = useRef<HTMLElement>(null);
  const pinEnd = `+=${lines.length * PIN_DISTANCE_PER_LINE}%`;

  useGSAP(
    () => {
      const steps = gsap.utils.toArray<HTMLElement>('.story-step');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: pinEnd,
          scrub: 0.6,
          pin: true,
          anticipatePin: 1,
        },
      });

      steps.forEach((step) => {
        const words = step.querySelectorAll('.story-word');

        tl.set(step, { opacity: 1 })
          .fromTo(
            words,
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.6 / words.length }
          )
          .to(step, { opacity: 0, y: -25, duration: 0.6, ease: 'power2.in' }, '+=0.75');
      });
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      id={id}
      className={cn(
        'relative z-30 h-svh w-full bg-neutral-950 text-white flex items-center justify-center px-6 md:px-16 overflow-hidden select-none',
        className
      )}
    >
      <div className="relative grid grid-cols-1 grid-rows-1 place-items-center text-center max-w-3xl mx-auto w-full">
        {lines.map((line) => (
          <h3
            key={line}
            className={cn(
              'story-step col-start-1 row-start-1 text-2xl sm:text-4xl md:text-5xl font-light tracking-tight leading-[1.25] opacity-0',
              textClassName
            )}
          >
            {line.split(' ').map((word, i) => (
              <span key={i}>
                <span className="story-word inline-block">{word}</span>{' '}
              </span>
            ))}
          </h3>
        ))}
      </div>
    </section>
  );
}
