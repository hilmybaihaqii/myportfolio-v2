import { SITE } from '@/lib/data/site';
import { cn } from '@/lib/utils';

const NAME_ROWS = ['HILMY', 'BAIHAQI.'];

export const HERO_NAME_COLUMNS = Math.max(...NAME_ROWS.map((row) => row.length));

// Bingkai tata letak untuk nama dan indikator scroll di Hero
export function HeroTitleFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative z-20 flex h-full w-full flex-col px-6 sm:pt-32 pb-8 sm:px-12 md:px-16 md:pt-40 pointer-events-none">
      {children}
    </div>
  );
}

export default function HeroTitle() {
  return (
    <div className="relative w-full max-w-7xl text-left z-30 my-auto sm:my-0">
      <h1
        aria-label={SITE.name}
        className="text-[15vw] sm:text-[11vw] font-black uppercase leading-[0.85] tracking-tighter text-white"
      >
        {NAME_ROWS.map((row, rowIndex) => (
          <span key={row} aria-hidden className={cn('block whitespace-nowrap', rowIndex === 0 ? 'pt-2' : 'pb-2')}>
            {row.split('').map((char, col) => (
              // Slot digerakkan per kolom oleh scroll; huruf di dalamnya oleh animasi masuk
              <span key={col} data-col={col} className="hero-letter-slot inline-block will-change-transform">
                <span className="hero-letter inline-block">{char}</span>
              </span>
            ))}
          </span>
        ))}
      </h1>
    </div>
  );
}
