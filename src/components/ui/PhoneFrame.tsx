import { cn } from '@/lib/utils';

interface PhoneFrameProps {
  children: React.ReactNode;
  className?: string;
}

// Bingkai ponsel untuk screenshot aplikasi mobile (rasio layar 9:19.5), pasangan BrowserFrame untuk situs.
// Tanpa garis tepi: bezel dibentuk oleh warna badan ponsel dan bayangannya.
export default function PhoneFrame({ children, className }: PhoneFrameProps) {
  return (
    <div
      className={cn(
        'aspect-9/19.5 rounded-[2rem] bg-neutral-800 p-2 shadow-[0_40px_80px_-24px_rgba(0,0,0,0.95)]',
        className
      )}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[1.55rem] bg-neutral-900">
        {children}
        {/* Pulau kamera di atas layar */}
        <span aria-hidden className="absolute left-1/2 top-2.5 z-10 h-[5%] max-h-5 w-[30%] -translate-x-1/2 rounded-full bg-neutral-950" />
      </div>
    </div>
  );
}
