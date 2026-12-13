import { cn } from '@/lib/utils';

interface ArrowLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  label: string;
  size?: 'sm' | 'md';
}

const SIZES = {
  sm: {
    link: 'gap-2.5 text-[9px] md:text-[10px]',
    circle: 'w-6 h-6 md:w-7 md:h-7',
    icon: 'w-2 h-2 md:w-2.5 md:h-2.5',
  },
  md: {
    link: 'gap-4 text-xs md:text-sm',
    circle: 'w-8 h-8',
    icon: 'w-3 h-3',
  },
};

// Link dengan teks yang bergulir ke atas & panah yang berputar saat di-hover
export default function ArrowLink({ label, size = 'md', className, ...props }: ArrowLinkProps) {
  const styles = SIZES[size];

  return (
    <a
      {...props}
      className={cn(
        'group inline-flex items-center font-mono text-white tracking-[0.2em] uppercase',
        styles.link,
        className
      )}
    >
      <span className="relative flex flex-col h-[1.3em] overflow-hidden">
        <span className="transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full text-neutral-300">
          {label}
        </span>
        <span
          aria-hidden
          className="absolute top-full left-0 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full text-white"
        >
          {label}
        </span>
      </span>

      <span
        className={cn(
          'flex items-center justify-center rounded-full border border-neutral-800 transition-colors duration-500 group-hover:border-white group-hover:bg-white group-hover:text-black',
          styles.circle
        )}
      >
        <svg
          className={cn('-rotate-45 transition-transform duration-500 group-hover:rotate-0', styles.icon)}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path strokeLinecap="square" strokeLinejoin="miter" d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </span>
    </a>
  );
}
