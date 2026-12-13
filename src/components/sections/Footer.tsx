import { SITE, SOCIAL_LINKS } from '@/lib/data/site';
import LiveClock from '@/components/ui/LiveClock';

export default function Footer() {
  return (
    <footer className="relative w-full bg-neutral-950 text-neutral-400 border-t border-neutral-900 overflow-hidden">
      <div className="w-full px-6 md:px-16 pt-14 pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pt-20 md:pb-[calc(5rem+env(safe-area-inset-bottom))] flex flex-col justify-between gap-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-start">
          <div className="md:col-span-7 flex flex-col space-y-4">
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-white font-normal">{SITE.name}</span>
            <p className="text-xs md:text-sm font-light text-neutral-500 max-w-md leading-relaxed">
              I care about clean work, steady learning, and good teamwork in software and research.
            </p>
          </div>

          <div className="md:col-span-5 flex flex-col md:items-end space-y-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-neutral-600">Local Time</span>
            <div className="font-mono text-xs text-neutral-300 space-y-1 md:text-right">
              <div>
                <LiveClock /> <span className="text-neutral-500 text-[10px]">{SITE.timeZoneLabel}</span>
              </div>
              <p className="text-neutral-500 text-[11px]">Jakarta, Indonesia (UTC+7)</p>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-neutral-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 font-mono text-[11px]">
          <div className="flex items-center gap-6 md:gap-8">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden h-[1.3em] text-neutral-400 hover:text-white transition-colors"
              >
                <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
                  {item.label}
                </span>
                <span
                  aria-hidden
                  className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 text-white"
                >
                  {item.label}
                </span>
              </a>
            ))}
          </div>

          <div className="text-neutral-600">
            <span>© {new Date().getFullYear()}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
