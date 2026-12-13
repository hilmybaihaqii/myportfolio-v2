import { rect, type Illustration, type Point } from './shared';

// DMOUV: sensor gerak di plafon mendeteksi orang di ruangan, aplikasi di ponsel meneruskannya,
// lalu lampu gantung dan kipas berdiri menyala. Semua garis tersambung, tanpa bagian yang melayang.

const LAMP_X = 104;
const SENSOR: Point = [168, 24];
const FAN: Point = [456, 112];

/** Lingkaran sebagai path (bisa digambar DrawSVG) */
const circle = ([cx, cy]: Point, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

/** Satu bilah kipas berbentuk tetesan dari pusat `c`, mengarah ke sudut (derajat) */
const blade = (c: Point, angle: number, reach: number) => {
  const polar = (radius: number, offset: number) => {
    const rad = ((angle + offset) * Math.PI) / 180;
    return `${(c[0] + radius * Math.cos(rad)).toFixed(1)} ${(c[1] + radius * Math.sin(rad)).toFixed(1)}`;
  };
  return `M${c[0]} ${c[1]}Q${polar(reach * 0.78, -34)} ${polar(reach, 0)}Q${polar(reach * 0.78, 34)} ${c[0]} ${c[1]}`;
};

/** Jeruji pelindung kipas: jari-jari dari tepi hub ke cincin luar */
const spokes = (c: Point, r0: number, r1: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + Math.PI / count;
    const p = (r: number) => `${(c[0] + r * Math.cos(a)).toFixed(1)} ${(c[1] + r * Math.sin(a)).toFixed(1)}`;
    return `M${p(r0)}L${p(r1)}`;
  }).join('');

// Alur sinyal: sensor → ponsel, lalu ponsel → lampu dan ponsel → kipas (ujungnya menempel di bendanya)
const SENSOR_LINK = `M${SENSOR[0] + 10} ${SENSOR[1] + 6}C204 34 208 58 216 70`;
const LAMP_LINK = 'M216 178C182 178 158 146 131 108';
const FAN_LINK = 'M344 178C386 178 408 168 448 167';

export const DMOUV: Illustration = {
  strokes: [
    /* Ponsel */
    rect(216, 14, 128, 292, 18),
    rect(262, 24, 36, 8, 4),
    'M266 296h28',
    // Kartu status ruangan: ikon orang (ada orang di dalam)
    rect(232, 84, 96, 52, 8),
    circle([254, 102], 6),
    'M243 126a11 11 0 0 1 22 0',
    // Kartu perangkat: lampu & kipas
    rect(232, 146, 44, 62, 8),
    rect(284, 146, 44, 62, 8),
    'M254 156a7 7 0 0 1 4 12.7V173h-8v-4.3A7 7 0 0 1 254 156Z',
    'M251 177h6',
    blade([306, 166], -90, 10),
    blade([306, 166], 30, 10),
    blade([306, 166], 150, 10),
    // Kartu pemakaian energi
    rect(232, 218, 96, 50, 8),

    /* Sensor gerak di plafon */
    rect(SENSOR[0] - 10, SENSOR[1], 20, 4, 1),
    `M${SENSOR[0] - 10} ${SENSOR[1] + 4}a10 10 0 0 0 20 0`,

    /* Lampu gantung */
    rect(LAMP_X - 12, 24, 24, 6, 2),
    `M${LAMP_X} 30V72`,
    rect(LAMP_X - 6, 72, 12, 8, 2),
    `M74 118C74 96 86 80 ${LAMP_X} 80C122 80 134 96 134 118Z`,
    'M70 118H138',
    `M${LAMP_X - 8} 118a8 8 0 0 0 16 0`,

    /* Kipas berdiri */
    circle(FAN, 48),
    blade(FAN, -90, 36),
    blade(FAN, 30, 36),
    blade(FAN, 150, 36),
    rect(FAN[0] - 8, 160, 16, 14, 4),
    `M${FAN[0]} 174V276`,
    rect(FAN[0] - 6, 214, 12, 8, 2),
    `M420 296C420 284 436 276 ${FAN[0]} 276C476 276 492 284 492 296Z`,
  ],
  details: [
    // Plafon & lantai ruangan di kiri dan kanan ponsel
    'M24 24H200M360 24H536',
    'M24 296H200M360 296H536',
    // Isi aplikasi: bilah status, judul, keterangan kartu, grafik energi, navigasi bawah
    'M232 46h16M310 46h4M318 46h4M326 46h4',
    'M232 64h56M232 74h34',
    'M274 100h40M274 110h26',
    'M244 260v-8M252 260v-14M260 260v-6M268 260v-18M276 260v-11M284 260v-16M292 260v-5M300 260v-12M308 260v-9M316 260v-4',
    'M244 286h12M274 286h12M304 286h12',
    // Kerucut cahaya lampu & genangannya di lantai
    'M74 122L46 236M134 122L162 236',
    'M46 236Q104 252 162 236',
    // Jeruji & cincin dalam pelindung kipas, tombol di alas
    spokes(FAN, 40, 48, 36),
    circle(FAN, 40),
    'M446 288h4M454 288h4M462 288h4',
    // Alur sinyal
    SENSOR_LINK,
    LAMP_LINK,
    FAN_LINK,
  ],
  // Tombol nyala/mati kedua perangkat
  accents: [rect(240, 190, 28, 10, 5), rect(292, 190, 28, 10, 5)],
  nodes: [
    // Hub kipas, kenop toggle, lampu indikator sensor
    [FAN[0], FAN[1], 7],
    [262, 195, 3.5],
    [314, 195, 3.5],
    [SENSOR[0], SENSOR[1] + 8, 2.5],
  ],
  labels: [
    [82, 316, 'Lamp'],
    [438, 316, 'Fan'],
    [140, 80, 'Sensor'],
  ],
  // Berdenyut berpasangan: gelombang deteksi sensor, lalu berkas cahaya lampu
  waves: [
    `M${SENSOR[0] - 16} ${SENSOR[1] + 14}a16 16 0 0 0 32 0`,
    `M${LAMP_X - 14} 132l-5 12`,
    `M${SENSOR[0] - 24} ${SENSOR[1] + 20}a24 24 0 0 0 48 0`,
    `M${LAMP_X + 14} 132l5 12`,
    `M${LAMP_X - 5} 136l-2 13`,
    `M${LAMP_X + 5} 136l2 13`,
  ],
  tracks: [SENSOR_LINK, LAMP_LINK, FAN_LINK],
  trackDuration: 2.4,
};
