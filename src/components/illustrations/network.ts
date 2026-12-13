import { polyline, rect, type Illustration, type Point } from './shared';

// NETWORK: menara pemancar dengan banyak antena, memancarkan sinyal ke perangkat sekitar
const TOWER = { centerX: 280, topY: 70, baseY: 300, topHalf: 10, baseHalf: 44 };
const BRACE_LEVELS = [70, 120, 170, 220, 270, 300];

// Setengah lebar menara pada ketinggian tertentu (menara melebar ke bawah)
const towerHalf = (y: number) =>
  TOWER.topHalf + ((y - TOWER.topY) / (TOWER.baseY - TOWER.topY)) * (TOWER.baseHalf - TOWER.topHalf);
const towerLeft = (y: number): Point => [+(TOWER.centerX - towerHalf(y)).toFixed(1), y];
const towerRight = (y: number): Point => [+(TOWER.centerX + towerHalf(y)).toFixed(1), y];

// Busur gelombang sinyal di kiri & kanan puncak menara
const signalArc = (radius: number, side: 1 | -1) => {
  const dx = +(radius * 0.819).toFixed(1);
  const dy = +(radius * 0.574).toFixed(1);
  return `M${280 + side * dx} ${58 - dy}A${radius} ${radius} 0 0 ${side === 1 ? 1 : 0} ${280 + side * dx} ${58 + dy}`;
};

export const NETWORK: Illustration = {
  strokes: [
    // Kaki menara, puncak, dan tiang
    polyline([towerLeft(300), towerLeft(70), towerRight(70), towerRight(300)]),
    'M280 70V34',
    'M274 70V50M286 70V54',
    // Palang mendatar
    ...BRACE_LEVELS.slice(1, -1).map((y) => polyline([towerLeft(y), towerRight(y)])),
    // Antena panel (dua tingkat) beserta lengannya
    rect(246, 76, 8, 36, 2),
    rect(306, 76, 8, 36, 2),
    'M254 94h14M292 94h14',
    rect(238, 128, 8, 32, 2),
    rect(314, 128, 8, 32, 2),
    'M246 144h12M302 144h12',
    // Lengan antena parabola
    'M246 196h6M308 212h6',
    // Tanah & rumah perangkat
    'M170 300H400',
    rect(340, 280, 36, 20),
    // Ponsel
    rect(60, 98, 26, 44, 4),
    // Gedung
    rect(58, 210, 42, 54),
    // Menara kecil
    'M472 146L484 94L496 146M476 130h16M480 114h8',
    // Rumah
    'M460 240L484 218L508 240',
    'M466 240V264H502V240',
  ],
  details: [
    // Rangka silang di antara palang
    ...BRACE_LEVELS.slice(0, -1).flatMap((y, i) => {
      const nextY = BRACE_LEVELS[i + 1];
      return [polyline([towerLeft(y), towerRight(nextY)]), polyline([towerRight(y), towerLeft(nextY)])];
    }),
    'M348 300v-12h8v12M324 296h16',
    'M68 136h10',
    'M66 222h8M84 222h8M66 236h8M84 236h8M66 250h8M84 250h8',
    'M480 264v-12h8v12',
  ],
  accents: [],
  nodes: [
    [280, 34, 3],
    // Antena parabola
    [236, 196, 10],
    [236, 196, 3],
    [324, 212, 9],
    [324, 212, 2.5],
    [484, 94, 2.5],
  ],
  labels: [],
  waves: [44, 68, 92, 116].flatMap((radius) => [signalArc(radius, -1), signalArc(radius, 1)]),
  tracks: [],
  trackDuration: 0,
};
