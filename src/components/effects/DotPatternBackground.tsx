'use client';

import { useEffect, useRef } from 'react';

interface DotPatternBackgroundProps {
  dotSize?: number;
  dotSpacing?: number;
  hoverRadius?: number;
  maxScale?: number;
}

export default function DotPatternBackground({
  dotSize = 2.5,
  dotSpacing = 30,
  hoverRadius = 150,
  maxScale = 3.5,
}: DotPatternBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let isVisible = false;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
      vx: 0,
      vy: 0,
    };

    interface Dot {
      x: number;
      y: number;
      scale: number;
      velocityScale: number;
      targetScale: number;
      offsetX: number;
      offsetY: number;
      vx: number;
      vy: number;
    }

    let dots: Dot[] = [];

    const initGrid = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      dots = [];

      const cols = Math.ceil(width / dotSpacing) + 2;
      const rows = Math.ceil(height / dotSpacing) + 2;

      for (let i = -1; i < cols; i++) {
        for (let j = -1; j < rows; j++) {
          dots.push({
            x: i * dotSpacing,
            y: j * dotSpacing,
            scale: 1,
            velocityScale: 0,
            targetScale: 1,
            offsetX: 0,
            offsetY: 0,
            vx: 0,
            vy: 0,
          });
        }
      }
    };

    initGrid();

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.targetX = e.clientX - rect.left;
      mouse.targetY = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.targetX = -1000;
      mouse.targetY = -1000;
    };

    const handleResize = () => {
      initGrid();
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', handleResize);

    const render = () => {
      // Spring physics untuk kursor
      const springK = 0.08;
      const damp = 0.75;

      const ax = (mouse.targetX - mouse.x) * springK;
      const ay = (mouse.targetY - mouse.y) * springK;
      mouse.vx = (mouse.vx + ax) * damp;
      mouse.vy = (mouse.vy + ay) * damp;
      mouse.x += mouse.vx;
      mouse.y += mouse.vy;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];

        const dx = mouse.x - dot.x;
        const dy = mouse.y - dot.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < hoverRadius) {
          const factor = Math.pow(1 - dist / hoverRadius, 2);
          dot.targetScale = 1 + (maxScale - 1) * factor;

          const angle = Math.atan2(dy, dx);
          const pullForce = factor * 12;
          const targetOffsetX = Math.cos(angle) * pullForce;
          const targetOffsetY = Math.sin(angle) * pullForce;

          dot.vx += (targetOffsetX - dot.offsetX) * 0.1;
          dot.vy += (targetOffsetY - dot.offsetY) * 0.1;
        } else {
          dot.targetScale = 1;
          dot.vx += (0 - dot.offsetX) * 0.1;
          dot.vy += (0 - dot.offsetY) * 0.1;
        }

        // Spring Physics untuk perbesaran ukuran
        const scaleForce = (dot.targetScale - dot.scale) * 0.12;
        dot.velocityScale = (dot.velocityScale + scaleForce) * 0.78;
        dot.scale += dot.velocityScale;

        // Spring Physics untuk offset magnetik
        dot.vx *= 0.82;
        dot.vy *= 0.82;
        dot.offsetX += dot.vx;
        dot.offsetY += dot.vy;

        const renderX = dot.x + dot.offsetX;
        const renderY = dot.y + dot.offsetY;
        const currentRadius = dotSize * dot.scale;

        ctx.beginPath();
        ctx.arc(renderX, renderY, Math.max(0.1, currentRadius), 0, Math.PI * 2);

        // Solid opacity (Opaqueness) disesuaikan agar tidak hilang oleh filter
        if (dot.scale > 1.1) {
          ctx.fillStyle = '#ffffff';
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        }

        ctx.fill();
      }

      if (isVisible) animationFrameId = requestAnimationFrame(render);
    };

    // Loop render hanya berjalan selama kanvas terlihat di layar
    const observer = new IntersectionObserver(([entry]) => {
      const wasVisible = isVisible;
      isVisible = entry.isIntersecting;
      if (isVisible && !wasVisible) render();
    });
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, [dotSize, dotSpacing, hoverRadius, maxScale]);

  return (
    <div className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden">
      {/* SVG Filter Gooey dengan koordinat absolut agar aman */}
      <svg className="absolute h-0 w-0 pointer-events-none">
        <defs>
          <filter id="gooey-bubbles">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 12 -3"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <canvas
        ref={canvasRef}
        className="h-full w-full opacity-60"
        style={{ filter: 'url(#gooey-bubbles)' }}
      />
    </div>
  );
}