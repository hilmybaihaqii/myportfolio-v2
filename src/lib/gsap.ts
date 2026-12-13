import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Observer } from 'gsap/Observer';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useGSAP } from '@gsap/react';

// Satu-satunya tempat registrasi plugin & konfigurasi global GSAP.
// Selalu import gsap dari file ini, bukan langsung dari 'gsap'.
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, Observer, MotionPathPlugin, DrawSVGPlugin, useGSAP);

  // ignoreMobileResize: perubahan TINGGI saja (toolbar Safari/Chrome mobile muncul/hilang) tidak memicu
  // hitung ulang pin, jadi scroll tidak loncat. Perubahan lebar (rotasi layar, resize jendela) tetap memicu
  // refresh lewat event 'resize', supaya semua section menyesuaikan ukuran barunya.
  ScrollTrigger.config({
    ignoreMobileResize: true,
    autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load,resize',
  });
}

export { gsap, ScrollTrigger, Observer, MotionPathPlugin, DrawSVGPlugin, useGSAP };
