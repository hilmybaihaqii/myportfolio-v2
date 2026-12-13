'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ScrollTrigger } from '@/lib/gsap';
import { EASE_LUX } from '@/lib/motion';
import { formatPeriod, type ExperienceItem } from '@/lib/data/experiences';
import { cn } from '@/lib/utils';
// Galeri foto: ExperienceStack (tumpukan) atau ExperienceGallery (flipbook), keduanya menerima props yang sama
import ExperienceStack from './ExperienceStack';

interface ExperienceRowProps {
  item: ExperienceItem;
  // Nomor urut tampilan (mengikuti hasil pengurutan)
  number: number;
  isExpanded: boolean;
  // true saat baris lain sedang di-hover
  isDimmed: boolean;
  onToggle: () => void;
  onHoverChange: (isHovered: boolean) => void;
}

// Satu entri pengalaman dengan susunan seperti CV. Jabatan, instansi, kota, dan periode
// selalu terlihat; poin tanggung jawab dan skill ada di dalam akordion.
export default function ExperienceRow({
  item,
  number,
  isExpanded,
  isDimmed,
  onToggle,
  onHoverChange,
}: ExperienceRowProps) {
  const detailsId = `experience-${item.id}`;

  return (
    <article
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      className={cn(
        'group border-b border-neutral-900 transition-opacity duration-500',
        isDimmed ? 'opacity-40' : 'opacity-100'
      )}
    >
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={detailsId}
        onClick={onToggle}
        className="grid w-full grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start py-10 md:py-12 text-left cursor-pointer focus-visible:outline-1 focus-visible:outline-neutral-500"
      >
        <span className="md:col-span-1 font-mono text-xs text-neutral-600 group-hover:text-neutral-300 transition-colors pt-1">
          {String(number).padStart(2, '0')}
        </span>

        <span className="md:col-span-7 flex flex-col gap-2">
          <span className="text-2xl sm:text-3xl md:text-4xl font-light tracking-tight text-neutral-200 group-hover:text-white transition-colors duration-300">
            {item.role}
          </span>
          <span className="font-mono text-xs sm:text-sm tracking-wide">
            <span className="text-neutral-300 font-medium">{item.organization}</span>
            <span className="text-neutral-600 mx-2">/</span>
            <span className="text-neutral-500">{item.location}</span>
          </span>
        </span>

        <span className="md:col-span-4 flex items-center justify-between md:justify-end gap-6 pt-1 order-first md:order-0">
          <span className="font-mono text-xs text-neutral-400 tracking-widest uppercase">{formatPeriod(item)}</span>
          <motion.span
            aria-hidden
            className="font-mono text-base text-neutral-400 group-hover:text-white"
            animate={{ rotate: isExpanded ? 45 : 0 }}
            transition={{ duration: 0.5, ease: EASE_LUX }}
          >
            +
          </motion.span>
        </span>
      </button>

      {/* Tinggi halaman berubah saat akordion dibuka/ditutup, jadi posisi pin di bawahnya dihitung ulang */}
      <AnimatePresence initial={false} onExitComplete={() => ScrollTrigger.refresh()}>
        {isExpanded && (
          <motion.div
            key="details"
            id={detailsId}
            className="overflow-hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_LUX }}
            onAnimationComplete={() => ScrollTrigger.refresh()}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 pb-12">
              <div className="hidden md:block md:col-span-1" />

              <ul className="md:col-span-7 space-y-2">
                {item.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex gap-4 text-sm md:text-base font-light leading-relaxed text-neutral-400"
                  >
                    <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-neutral-600" />
                    {highlight}
                  </li>
                ))}
              </ul>

              <div className="md:col-span-4 space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-600">Skills</p>
                <ul className="space-y-1.5 font-mono text-xs tracking-wide text-neutral-300">
                  {item.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </div>
            </div>

            {item.docs.length > 0 && (
              <div className="pb-14">
                <ExperienceStack docs={item.docs} label={item.organization} />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
