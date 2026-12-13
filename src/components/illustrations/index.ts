import type { Illustration } from './shared';
import { WEB } from './web';
import { AI } from './ai';
import { NETWORK } from './network';
import { DMOUV } from './dmouv';

// Untuk menambah ilustrasi baru: buat file baru di folder ini, lalu daftarkan di sini
export const ILLUSTRATIONS = {
  web: WEB,
  ai: AI,
  network: NETWORK,
  dmouv: DMOUV,
} satisfies Record<string, Illustration>;

export type IllustrationType = keyof typeof ILLUSTRATIONS;
