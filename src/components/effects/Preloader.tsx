'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { markIntroDone } from '@/lib/intro';
import { EASE_CURTAIN, prefersReducedMotion } from '@/lib/motion';

// Kata terakhir adalah yang paling lama tampil sebelum layar tersibak
const GREETINGS = ['Hello', 'Bonjour', 'Hola', 'Ciao', 'こんにちは', '안녕하세요', 'Halo'];

const FIRST_WORD_MS = 900;
const NEXT_WORD_MS = 170;
const LAST_WORD_MS = 650;

// Tepi bawah tirai: melengkung saat mulai naik, lalu rata
const CURVE_START = 'M0 0 L100 0 Q50 200 0 0';
const CURVE_END = 'M0 0 L100 0 Q50 0 0 0';

// Loader pembuka: sapaan dalam beberapa bahasa, lalu layar tersibak ke atas
export default function Preloader() {
  const [isLoading, setIsLoading] = useState(true);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const finish = () => {
      setIsLoading(false);
      markIntroDone();
    };

    if (prefersReducedMotion()) {
      const frame = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(frame);
    }

    let current = 0;
    let timeout: ReturnType<typeof setTimeout>;

    const showNext = () => {
      if (current === GREETINGS.length - 1) {
        timeout = setTimeout(finish, LAST_WORD_MS);
        return;
      }

      timeout = setTimeout(
        () => {
          current += 1;
          setIndex(current);
          showNext();
        },
        current === 0 ? FIRST_WORD_MS : NEXT_WORD_MS
      );
    };
    showNext();

    return () => clearTimeout(timeout);
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="preloader"
          aria-hidden
          className="fixed inset-0 z-100 flex items-center justify-center bg-neutral-950 text-white select-none"
          exit={{ y: '-100%' }}
          transition={{ duration: 0.9, ease: EASE_CURTAIN }}
        >
          <motion.p
            className="flex items-center gap-4 text-4xl sm:text-5xl md:text-6xl font-light tracking-tight"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.15 }}
          >
            <span className="block h-2 w-2 rounded-full bg-white" />
            {GREETINGS[index]}
          </motion.p>

          <svg
            className="absolute top-full left-0 h-[18vh] w-full fill-neutral-950"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <motion.path
              initial={{ d: CURVE_START }}
              exit={{ d: CURVE_END }}
              transition={{ duration: 0.9, ease: EASE_CURTAIN }}
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
