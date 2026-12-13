'use client';

import { useState } from 'react';
import { useLenis } from 'lenis/react';

export default function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);

  const lenis = useLenis(({ scroll }) => setIsVisible(scroll > 400));

  const scrollToTop = () => {
    lenis?.scrollTo(0, { duration: 1.8 });
  };

  return (
    <button
      onClick={scrollToTop}
      aria-label="Back to top"
      className={`group fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-6 md:bottom-[calc(2rem+env(safe-area-inset-bottom))] md:right-10 z-50 flex items-center justify-center rounded-full bg-white text-black cursor-pointer select-none overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] mix-blend-difference will-change-transform ${
        isVisible
          ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 scale-50 translate-y-6 pointer-events-none'
      } h-12 md:h-14 w-12 md:w-14 hover:w-37.5 md:hover:w-41.25 px-0 hover:px-4 active:scale-95`}
    >
      <div className="flex items-center justify-center w-full">
        {/* Ikon Panah: Berada Presisi di Titik Sumbu Pusat */}
        <div className="shrink-0 w-5 h-5 flex items-center justify-center relative overflow-hidden">
          <svg
            className="w-4 h-4 md:w-4.5 md:h-4.5 stroke-black transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-6"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>

          <svg
            className="absolute w-4 h-4 md:w-4.5 md:h-4.5 stroke-black translate-y-6 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-y-0"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </div>

        {/* Teks: Mengembang Halus dari Sisi Kanan saat Hover */}
        <div className="max-w-0 opacity-0 group-hover:max-w-30 group-hover:opacity-100 group-hover:ml-2.5 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] overflow-hidden whitespace-nowrap">
          <span className="font-mono text-[9px] md:text-[10px] uppercase tracking-[0.2em] font-medium text-black">
            Back to Top
          </span>
        </div>
      </div>
    </button>
  );
}