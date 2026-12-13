export type Point = [x: number, y: number];
export type Node = [x: number, y: number, radius: number];

export interface Illustration {
  // Garis utama, digambar berurutan (DrawSVG)
  strokes: string[];
  // Garis pelengkap yang lebih redup
  details: string[];
  // Garis putih yang digambar paling akhir sebagai penekanan
  accents: string[];
  nodes: Node[];
  labels: [x: number, y: number, text: string][];
  // Garis yang berdenyut bergantian (mis. gelombang sinyal), berpasangan dua-dua
  waves: string[];
  // Lintasan tak terlihat yang dilewati titik sinyal (MotionPath)
  tracks: string[];
  trackDuration: number;
}

// Semua ilustrasi digambar pada kanvas 560 x 320
export const VIEWBOX = '0 0 560 320';

/* ---------- Helper bentuk ---------- */
export const rect = (x: number, y: number, w: number, h: number, r = 0) =>
  r
    ? `M${x + r} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${y + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`
    : `M${x} ${y}h${w}v${h}h${-w}Z`;

export const cross = ([x, y]: Point, size = 3.5) => `M${x - size} ${y - size}l${size * 2} ${size * 2}m0 ${-size * 2}l${-size * 2} ${size * 2}`;

export const polyline = (points: Point[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
