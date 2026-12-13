import type { Metadata, Viewport } from "next";
import { Figtree, JetBrains_Mono } from "next/font/google";
import SmoothScroll from '@/components/providers/SmoothScroll';
import Preloader from '@/components/effects/Preloader';
import ScrollProgress from '@/components/effects/ScrollProgress';
import CustomCursor from '@/components/effects/CustomCursor';
import BackToTop from '@/components/ui/BackToTop';
import "./globals.css";

// Konfigurasi Font Figtree
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

// Font Monospace (pilihan untuk elemen data/kategori teknis)
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "HB | Portfolio",
  description: "Software Engineer & UI/UX Designer",
};

// viewport-fit=cover: konten boleh memakai area di balik notch & home indicator (diatur lewat env(safe-area-inset-*)).
// themeColor: toolbar Safari/Chrome mobile ikut berwarna gelap, menyatu dengan halaman.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${figtree.variable} ${jetbrainsMono.variable}`}>
      <body className="antialiased font-sans">
        <SmoothScroll>
          <Preloader />
          <ScrollProgress />
          {children}
          <BackToTop />
          <CustomCursor />
        </SmoothScroll>
      </body>
    </html>
  );
}