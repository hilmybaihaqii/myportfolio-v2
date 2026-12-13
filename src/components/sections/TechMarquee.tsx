import Marquee from '@/components/ui/Marquee';
import { TECH_ROWS } from '@/lib/data/tech';

export default function TechMarquee() {
  return (
    <section className="relative w-full bg-neutral-950 py-16 md:py-24 overflow-hidden select-none border-t border-neutral-900">
      <div className="w-full px-6 flex justify-center mb-10 md:mb-14">
        <span className="font-mono text-xs md:text-sm text-neutral-500 uppercase tracking-[0.3em]">
          Stack & Technologies
        </span>
      </div>

      {/* Fade Masking Halus di Sisi Kiri & Kanan */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 md:w-48 bg-linear-to-r from-neutral-950 to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 md:w-48 bg-linear-to-l from-neutral-950 to-transparent z-10" />

      <div className="flex flex-col gap-6 md:gap-8">
        {TECH_ROWS.map((row, rowIndex) => (
          <Marquee key={rowIndex} reverse={rowIndex % 2 === 1}>
            {row.map((item) => (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group/item inline-flex items-center gap-8 md:gap-12 px-4 md:px-6"
              >
                <span className="text-xl sm:text-3xl md:text-4xl font-light tracking-tight text-neutral-400 transition-all duration-300 ease-out group-hover/item:text-white group-hover/item:scale-105 whitespace-nowrap">
                  {item.name}
                </span>
                <span className="text-sm md:text-base text-neutral-600 select-none">·</span>
              </a>
            ))}
          </Marquee>
        ))}
      </div>
    </section>
  );
}
