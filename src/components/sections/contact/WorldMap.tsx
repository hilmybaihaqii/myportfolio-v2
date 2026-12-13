'use client';

import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { gsap, useGSAP } from '@/lib/gsap';
import { EASE_LUX } from '@/lib/motion';
import { cn } from '@/lib/utils';
import {
  MAP_VIEWBOX,
  WORLD_DOTS,
  NODES,
  ROUTES,
  AMBIENT_NODES,
  type NodeKey,
} from '@/lib/data/world-map-data';

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 460;
const HOME: NodeKey = 'jakarta';

// Kebalikan dari proyeksi di world-map-data (x = 500 + 2.7*lon, y = 263.94 - 2.7*lat)
const toLonLat = ({ x, y }: { x: number; y: number }) => ({
  lon: (x - 500) / 2.7,
  lat: (263.94 - y) / 2.7,
});

function distanceKm(from: NodeKey, to: NodeKey) {
  const a = toLonLat(NODES[from]);
  const b = toLonLat(NODES[to]);
  const rad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;

  return Math.round((2 * 6371 * Math.asin(Math.sqrt(h))) / 100) * 100;
}

// Busur melengkung ke atas di antara dua titik
function arcPath(from: NodeKey, to: NodeKey) {
  const a = NODES[from];
  const b = NODES[to];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 1;
  const bow = dist * 0.22;

  let nx = -dy / dist;
  let ny = dx / dist;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }

  const cx = (a.x + b.x) / 2 + nx * bow;
  const cy = (a.y + b.y) / 2 + ny * bow;

  return `M${a.x} ${a.y} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}`;
}

const ROUTE_LIST = ROUTES.map((key, index) => ({
  key,
  node: NODES[key],
  path: arcPath(HOME, key),
  distance: distanceKm(HOME, key),
  delay: 0.2 + index * 0.12,
  pulseDuration: 3 + index * 0.45,
}));

const percentX = (x: number) => `${(x / MAP_WIDTH) * 100}%`;
const percentY = (y: number, offset = 0) => `${(y / MAP_HEIGHT) * 100 + offset}%`;

export default function WorldMap() {
  const [activeKey, setActiveKey] = useState<NodeKey | null>(null);
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  // Sinyal berjalan dari Jakarta ke tiap tujuan, mengikuti garis rutenya
  useGSAP(
    () => {
      gsap.utils.toArray<SVGCircleElement>('.map-signal').forEach((signal, index) => {
        const route = ROUTE_LIST[index];
        const track = signal.previousElementSibling as SVGPathElement;
        const startAt = route.delay + 1.6;

        gsap
          .timeline({
            // Hanya berjalan selama peta terlihat di layar
            scrollTrigger: { trigger: rootRef.current, start: 'top 85%', toggleActions: 'play pause resume pause' },
          })
          .fromTo(signal, { opacity: 0 }, { opacity: 1, duration: 0.4 }, startAt)
          .to(
            signal,
            {
              motionPath: { path: track, align: track, alignOrigin: [0.5, 0.5] },
              duration: route.pulseDuration,
              ease: 'none',
              repeat: -1,
            },
            startAt
          );
      });
    },
    { scope: rootRef }
  );

  const home = NODES[HOME];
  const activeRoute = ROUTE_LIST.find((route) => route.key === activeKey);

  // Hover untuk mouse, tap untuk layar sentuh
  const interaction = (key: NodeKey) => ({
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === 'mouse' && setActiveKey(key),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === 'mouse' && setActiveKey(null),
    onPointerDown: (e: React.PointerEvent) =>
      e.pointerType !== 'mouse' && setActiveKey((current) => (current === key ? null : key)),
  });

  return (
    <div ref={rootRef} className="absolute inset-0">
      <svg
        viewBox={MAP_VIEWBOX}
        className="w-full h-full overflow-visible"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden
      >
        <path d={WORLD_DOTS} className="fill-neutral-900/70" />

        {AMBIENT_NODES.map((node, i) => (
          <circle key={i} cx={node.x} cy={node.y} r={1.2} className="fill-neutral-800" />
        ))}

        {ROUTE_LIST.map((route) => {
          const isActive = activeKey === route.key;
          const isDimmed = activeKey !== null && !isActive;

          return (
            <g key={route.key} className={cn('transition-opacity duration-500', isDimmed && 'opacity-20')}>
              <motion.path
                d={route.path}
                fill="none"
                strokeWidth={1}
                strokeLinecap="round"
                className={cn('transition-[stroke] duration-500', isActive ? 'stroke-white' : 'stroke-neutral-700')}
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.6, ease: EASE_LUX, delay: route.delay }}
              />

              {!reduceMotion && <circle r={isActive ? 2.4 : 1.4} opacity={0} className="map-signal fill-white" />}

              <circle
                cx={route.node.x}
                cy={route.node.y}
                r={isActive ? 3.5 : 2}
                strokeWidth={0.8}
                className={cn(
                  'transition-all duration-300',
                  isActive ? 'fill-white stroke-white' : 'fill-neutral-950 stroke-neutral-500'
                )}
              />

              {/* Area sentuh yang lebih besar dari titiknya */}
              <circle
                cx={route.node.x}
                cy={route.node.y}
                r={18}
                className="fill-transparent cursor-pointer"
                {...interaction(route.key)}
              />
            </g>
          );
        })}

        {/* Titik utama (Jakarta) */}
        <g>
          {!reduceMotion && (
            <motion.circle
              cx={home.x}
              cy={home.y}
              className="fill-none stroke-white"
              strokeWidth={0.6}
              initial={{ r: 3.5, opacity: 0 }}
              animate={{ r: [3.5, 16], opacity: [0.7, 0] }}
              transition={{ duration: 2.4, ease: 'easeOut', repeat: Infinity }}
            />
          )}
          <circle cx={home.x} cy={home.y} r={3.5} className="fill-none stroke-neutral-400" strokeWidth={0.8} />
          <circle cx={home.x} cy={home.y} r={1.8} className="fill-white" />
        </g>
      </svg>

      {/* Label negara */}
      <div className="absolute inset-0 pointer-events-none font-mono text-[8px] md:text-[9px] uppercase whitespace-nowrap">
        <span
          className="absolute -translate-x-1/2 -translate-y-full tracking-widest text-neutral-300"
          style={{ left: percentX(home.x), top: percentY(home.y, -2) }}
        >
          {home.label}
        </span>

        {ROUTE_LIST.map((route) => {
          const isAbove = route.node.y > 40;

          return (
            <button
              key={route.key}
              type="button"
              className={cn(
                'absolute -translate-x-1/2 pointer-events-auto cursor-pointer uppercase tracking-wider transition-colors duration-300',
                isAbove && '-translate-y-full',
                activeKey === route.key ? 'text-white' : 'text-neutral-600 hover:text-neutral-300'
              )}
              style={{ left: percentX(route.node.x), top: percentY(route.node.y, isAbove ? -2 : 2.5) }}
              {...interaction(route.key)}
            >
              {route.node.label}
            </button>
          );
        })}
      </div>

      {/* Keterangan rute yang sedang dipilih */}
      <div className="absolute left-0 bottom-0 font-mono text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-neutral-500">
        {activeRoute ? (
          <motion.span
            key={activeRoute.key}
            className="block text-neutral-300"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_LUX }}
          >
            {home.label} → {activeRoute.node.label}
            <span className="text-neutral-600"> / </span>≈ {activeRoute.distance.toLocaleString('en-US')} km
          </motion.span>
        ) : (
          <span>Select a destination</span>
        )}
      </div>
    </div>
  );
}
