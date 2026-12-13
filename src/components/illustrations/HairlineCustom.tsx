'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

// Memasang figure Hairline buatan sendiri (dari folder /hairline, disalin oleh hairline/sync.mjs)
// dengan cara yang sama seperti paket @lucasmarkes/hairline memasang figure bawaannya.

type Stop = [number, number] | null;
interface FigureHandle { set(value: number): void; destroy(): void }
interface FigureDef {
  name: string;
  means: string;
  range: [number, number, number];
  tour: Stop[] | null;
  mount(ctx: { stage: HTMLElement; svg: SVGSVGElement; read: { textContent: string } }, value: number): FigureHandle;
}
interface Kernel {
  inject(root: Document): void;
  mk(tag: string, attrs: Record<string, string>, parent: Element): SVGSVGElement;
  tour(stage: HTMLElement, stops: Stop[], onStop?: (i: number) => void): { stop(): void };
  LAP: Stop[];
}

// Daftar figure kustom. Dimuat hanya di browser, karena engine-nya butuh DOM.
const FIGURES = {
  desk: () => import('./hairline/desk.js'),
  gpu: () => import('./hairline/gpu.js'),
  rack: () => import('./hairline/rack.js'),
} satisfies Record<string, () => Promise<{ default: unknown }>>;

export type CustomFigureName = keyof typeof FIGURES;

// intensity 0..1 ke angka milik figure: dua garis lurus yang bertemu di 0.5, seperti di paketnya
const valueAt = ([lo, mid, hi]: FigureDef['range'], i: number) =>
  i <= 0.5 ? lo + (i / 0.5) * (mid - lo) : mid + ((i - 0.5) / 0.5) * (hi - mid);

interface Props {
  name: CustomFigureName;
  intensity?: number;
  play?: boolean;
  theme?: 'light' | 'dark';
  label?: string;
  onRead?: (text: string) => void;
  className?: string;
  style?: CSSProperties;
}

export default function HairlineCustom({ name, intensity = 0.5, play = false, theme, label, onRead, className, style }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const handle = useRef<{ figure: FigureHandle; def: FigureDef } | null>(null);
  const read = useRef(onRead);
  useEffect(() => { read.current = onRead; });

  useEffect(() => {
    let alive = true;
    let teardown = () => {};

    Promise.all([import('./hairline/kernel.js'), FIGURES[name]()]).then(([kernel, mod]) => {
      const stage = ref.current;
      if (!alive || !stage) return;
      const HL = kernel.default as unknown as Kernel;
      const def = mod.default as unknown as FigureDef;

      HL.inject(document);
      stage.setAttribute('data-hairline', def.name);
      const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
      let text = '';
      const readout = {
        get textContent() { return text; },
        set textContent(v: string) { text = v == null ? '' : String(v); read.current?.(text); },
      };

      const figure = def.mount({ stage, svg, read: readout }, valueAt(def.range, intensity));
      if (!text) readout.textContent = 'rest';
      handle.current = { figure, def };
      const walk = play ? HL.tour(stage, def.tour ?? HL.LAP) : null;

      teardown = () => {
        walk?.stop();
        figure.destroy();
        svg.remove();
        stage.removeAttribute('data-hairline');
        handle.current = null;
      };
    });

    return () => { alive = false; teardown(); };
    // figure dipasang ulang hanya saat nama atau play berubah; intensity dikirim lewat effect di bawah
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, play]);

  useEffect(() => {
    const h = handle.current;
    if (h) h.figure.set(valueAt(h.def.range, intensity));
  }, [intensity]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      data-hairline-theme={theme}
      className={className}
      style={{ aspectRatio: '5 / 4', ...style }}
    />
  );
}
