import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Menggabungkan class Tailwind secara kondisional tanpa konflik
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
