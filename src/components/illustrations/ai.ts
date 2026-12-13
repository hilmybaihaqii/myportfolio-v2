import { cross, polyline, rect, type Illustration, type Node, type Point } from './shared';

// AI: data dua kelas → jaringan saraf → hasil prediksi
const CLASS_A: Point[] = [
  [40, 104],
  [54, 142],
  [70, 94],
  [82, 128],
  [60, 172],
  [98, 100],
  [42, 196],
];
const CLASS_B: Point[] = [
  [110, 204],
  [128, 176],
  [138, 224],
  [150, 152],
  [118, 232],
  [92, 226],
  [154, 200],
];

const NET_LAYERS: [x: number, ys: number[]][] = [
  [232, [105, 155, 205]],
  [310, [80, 130, 180, 230]],
  [388, [105, 155, 205]],
];

const BAR_BASE = 240;
const BARS: [x: number, height: number][] = [
  [458, 40],
  [480, 110],
  [502, 26],
  [522, 16],
];
const TOP_BAR = Math.max(...BARS.map(([, height]) => height));
const bar = ([x, height]: [number, number]) => rect(x, BAR_BASE - height, 14, height);

export const AI: Illustration = {
  strokes: [
    // Sumbu grafik data
    'M24 70V240H164',
    ...CLASS_B.map((point) => cross(point)),
    // Panah antar tahap
    'M180 155h22m-5-5l5 5-5 5',
    'M410 155h22m-5-5l5 5-5 5',
    // Diagram batang prediksi
    `M452 ${BAR_BASE}H542`,
    ...BARS.filter(([, height]) => height < TOP_BAR).map(bar),
  ],
  // Setiap simpul terhubung ke semua simpul di lapisan berikutnya
  details: NET_LAYERS.slice(0, -1).flatMap(([x, ys], layer) => {
    const [nextX, nextYs] = NET_LAYERS[layer + 1];
    return ys.flatMap((y) => nextYs.map((nextY) => `M${x} ${y}L${nextX} ${nextY}`));
  }),
  // Garis batas keputusan dan prediksi terkuat
  accents: ['M32 228C70 200 100 120 158 86', ...BARS.filter(([, height]) => height === TOP_BAR).map(bar)],
  nodes: [
    ...CLASS_A.map(([x, y]): Node => [x, y, 3.5]),
    ...NET_LAYERS.flatMap(([x, ys]) => ys.map((y): Node => [x, y, 6])),
  ],
  labels: [
    [24, 268, 'Data'],
    [232, 268, 'Model'],
    [452, 268, 'Prediction'],
  ],
  waves: [],
  tracks: [
    polyline([[232, 105], [310, 80], [388, 155]]),
    polyline([[232, 155], [310, 180], [388, 105]]),
    polyline([[232, 205], [310, 230], [388, 205]]),
    polyline([[232, 155], [310, 130], [388, 205]]),
  ],
  trackDuration: 2.2,
};
