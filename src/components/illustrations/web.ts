import { rect, type Illustration, type Node } from './shared';

// WEB: satu situs yang sama di layar desktop dan ponsel
const CARD_X = [36, 156, 276];

export const WEB: Illustration = {
  strokes: [
    // Jendela browser
    rect(20, 20, 380, 270, 8),
    'M20 48H400',
    rect(90, 27, 210, 14, 7),
    // Navigasi
    rect(36, 60, 12, 12, 2),
    rect(356, 58, 30, 16, 3),
    // Judul & tombol kedua
    'M36 102h150M36 118h110',
    rect(106, 172, 62, 20, 3),
    // Gambar utama
    rect(216, 92, 168, 106, 4),
    'M216 198L262 142L296 176L322 154L384 198',
    // Tiga kartu fitur
    ...CARD_X.map((x) => rect(x, 214, 108, 60, 4)),
    // Ponsel
    rect(424, 70, 112, 226, 14),
    'M466 82h28',
    rect(436, 98, 88, 52, 4),
    'M436 166h70',
    rect(436, 232, 40, 34, 3),
    rect(484, 232, 40, 34, 3),
    'M464 284h32',
  ],
  details: [
    'M366 30h20M366 34h20M366 38h20',
    'M250 66h24M286 66h24M322 66h24',
    'M36 138h130M36 148h118M36 158h90',
    ...CARD_X.map((x) => `M${x + 12} 248h60M${x + 12} 258h44`),
    'M436 150L462 122L480 138L494 126L524 150',
    'M436 178h52M436 188h60',
  ],
  accents: [rect(36, 172, 62, 20, 3), rect(436, 202, 88, 18, 3)],
  nodes: [
    [34, 34, 3],
    [46, 34, 3],
    [58, 34, 3],
    [352, 116, 8],
    ...CARD_X.map((x): Node => [x + 18, 230, 6]),
  ],
  labels: [],
  waves: [],
  tracks: [],
  trackDuration: 0,
};
