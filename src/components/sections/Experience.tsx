'use client';

import { useRef, useState } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { sortedExperiences } from '@/lib/data/experiences';
import ExperienceRow from './experience/ExperienceRow';

export default function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  // Entri teratas terbuka sejak awal; hanya satu yang terbuka pada satu waktu
  const [expandedId, setExpandedId] = useState<string | null>(sortedExperiences[0]?.id ?? null);

  useGSAP(
    () => {
      gsap.fromTo(
        '.reveal-exp-item',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' },
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative z-30 w-full bg-neutral-950 text-neutral-100 px-6 md:px-16 pb-36 pt-12 border-t border-neutral-900 overflow-hidden"
    >
      <div className="reveal-exp-item flex items-baseline justify-between mb-6 md:mb-8 border-b border-neutral-900 pb-5">
        <h2 className="text-3xl sm:text-5xl md:text-6xl font-light tracking-tighter text-white">Experience</h2>
        <span className="font-mono text-xs text-neutral-500 tracking-widest uppercase">02 / Trajectory</span>
      </div>

      {/* Posisi yang masih dijalani di atas; klik sebuah entri untuk melihat rinciannya */}
      <div className="flex flex-col">
        {sortedExperiences.map((item, index) => (
          // Wrapper dianimasikan GSAP; transisi redup CSS ada di baris di dalamnya agar tidak bentrok
          <div key={item.id} className="reveal-exp-item">
            <ExperienceRow
              item={item}
              number={index + 1}
              isExpanded={expandedId === item.id}
              isDimmed={hoveredId !== null && hoveredId !== item.id}
              onToggle={() => setExpandedId(expandedId === item.id ? null : item.id)}
              onHoverChange={(isHovered) => setHoveredId(isHovered ? item.id : null)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
