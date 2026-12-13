'use client';

import { motion, useScroll, useSpring } from 'framer-motion';

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 inset-x-0 z-60 h-0.5 bg-white origin-left mix-blend-difference will-change-transform"
      style={{ scaleX }}
    />
  );
}
