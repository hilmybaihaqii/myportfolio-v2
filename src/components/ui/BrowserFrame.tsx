import { cn } from '@/lib/utils';

interface BrowserFrameProps {
  // Alamat yang tampil di address bar, mis. "citrabanjir.id"
  domain: string;
  children: React.ReactNode;
  className?: string;
}

// Bingkai jendela browser untuk screenshot situs (rasio isi 16:10). Tanpa garis tepi:
// bentuknya dari sudut membulat, bilah alamat yang sedikit lebih terang, dan bayangan.
export default function BrowserFrame({ domain, children, className }: BrowserFrameProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl bg-neutral-900 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.95)]',
        className
      )}
    >
      <div className="flex items-center gap-3 bg-neutral-800/70 px-3 py-2">
        <span className="flex gap-1.5" aria-hidden>
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="h-1.5 w-1.5 rounded-full bg-neutral-600" />
          ))}
        </span>
        <span className="flex-1 truncate rounded-md bg-neutral-950/70 px-3 py-1 text-center font-mono text-[9px] tracking-wider text-neutral-400">
          {domain}
        </span>
        {/* Penyeimbang lebar tiga titik di kiri supaya alamat tepat di tengah */}
        <span className="w-9" aria-hidden />
      </div>

      <div className="relative aspect-16/10 overflow-hidden">{children}</div>
    </div>
  );
}
