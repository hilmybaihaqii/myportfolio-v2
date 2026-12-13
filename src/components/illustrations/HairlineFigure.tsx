'use client';

import { useState, type ComponentType, type CSSProperties } from 'react';
import type { HairlineProps } from '@lucasmarkes/hairline/react';
import { cn } from '@/lib/utils';
import HairlineCustom, { type CustomFigureName } from './HairlineCustom';

// Figure isometrik interaktif yang merespons gerakan mouse.
// - `custom`: figure buatan sendiri dari folder /hairline (dibuat dengan skill hairline-create)
// - `Component`: figure bawaan paket @lucasmarkes/hairline, mis. `Terrain` dari '@lucasmarkes/hairline/react'
// `play` membuatnya bergerak sendiri saat tidak disentuh (penting untuk layar sentuh).
// Hairline sudah menghormati prefers-reduced-motion dengan sendirinya.
type Entry =
  | { custom: CustomFigureName; label: string }
  | { Component: ComponentType<HairlineProps>; label: string };

export const HAIRLINE_FIGURES = {
  desk: {
    custom: 'desk',
    label: 'A developer desk: a monitor and a phone showing the same website, a keyboard and a mouse, all answering the pointer',
  },
  gpu: {
    custom: 'gpu',
    label: 'A GPU training rig: the card under the pointer spins up and the loss curve on the monitor falls faster',
  },
  rack: {
    custom: 'rack',
    label: 'A network rack: the patch cable under the pointer lifts and its route lights up to the router',
  },
} satisfies Record<string, Entry>;

export type HairlineFigureType = keyof typeof HAIRLINE_FIGURES;

// Warna disamakan dengan palet neutral situs
const THEME = {
  '--hairline-plate': '#0a0a0a',
  '--hairline-hi': '#f5f5f5',
  '--hairline-edge': '#a3a3a3',
  '--hairline-mid': '#525252',
  '--hairline-lo': '#262626',
} as CSSProperties;

export default function HairlineFigure({ type, className }: { type: HairlineFigureType; className?: string }) {
  // `as Entry`: saat ini semua figure kustom, tapi cabang figure bawaan paket tetap tersedia
  const entry = HAIRLINE_FIGURES[type] as Entry;
  const [readout, setReadout] = useState('');

  return (
    <figure className={cn('relative', className)} style={THEME}>
      {'custom' in entry ? (
        <HairlineCustom name={entry.custom} theme="dark" play label={entry.label} onRead={setReadout} className="w-full" />
      ) : (
        <entry.Component theme="dark" intensity={0.6} play label={entry.label} onRead={setReadout} className="w-full" />
      )}
      <figcaption
        aria-hidden
        className="pointer-events-none absolute bottom-2 right-2 font-mono text-[10px] uppercase tracking-[0.25em] text-neutral-500 tabular-nums"
      >
        {readout}
      </figcaption>
    </figure>
  );
}
