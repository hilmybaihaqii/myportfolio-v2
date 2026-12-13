import Image from 'next/image';
import type { ProjectItem } from '@/lib/data/projects';
import ArrowLink from '@/components/ui/ArrowLink';
import BrowserFrame from '@/components/ui/BrowserFrame';
import PhoneFrame from '@/components/ui/PhoneFrame';
import LineIllustration from '@/components/illustrations/LineIllustration';

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
  total: number;
}

const twoDigits = (value: number) => String(value).padStart(2, '0');

// Satu panel proyek selebar layar. Elemen ber-class `work-reveal` dan `work-number`
// dianimasikan oleh timeline scroll di SelectedWork.
export default function ProjectCard({ project, index, total }: ProjectCardProps) {
  const { media, link } = project;
  const number = twoDigits(index + 1);

  return (
    <div className="work-panel relative w-screen h-svh flex items-center justify-center overflow-hidden px-6 md:px-16 pt-16 md:pt-0 pb-10 md:pb-0 bg-neutral-950">
      {/* Nomor besar di latar, bergeser lebih lambat dari isi panel */}
      <span
        aria-hidden
        className="work-number pointer-events-none absolute -bottom-[3vw] right-[3vw] text-[30vw] font-black leading-none tracking-tighter text-transparent [-webkit-text-stroke:1px_#1c1c1c] will-change-transform"
      >
        {number}
      </span>

      <div className="relative w-full max-w-xl md:max-w-none flex flex-col md:flex-row items-center justify-center gap-6 md:gap-16">
        {/* Teks */}
        <div className="w-full md:w-5/12 flex flex-col">
          <div className="work-reveal flex items-center gap-2 font-mono text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-neutral-500 mb-3">
            <span className="text-white">{number}</span>
            <span className="text-neutral-700">/</span>
            <span>{twoDigits(total)}</span>
            <span className="text-neutral-700">/</span>
            <span className="truncate">{project.category}</span>
          </div>

          <h3 className="work-reveal text-3xl sm:text-4xl md:text-6xl font-light tracking-tight text-white leading-[1.05] mb-3 md:mb-5">
            {project.title}
          </h3>

          <p className="work-reveal text-xs sm:text-sm md:text-base font-light text-neutral-400 leading-relaxed max-w-lg mb-4 md:mb-6">
            {project.description}
          </p>

          <ul className="work-reveal flex flex-wrap gap-1.5 mb-5 md:mb-8">
            {project.tech.map((item) => (
              <li
                key={item}
                className="rounded-full bg-neutral-900 px-2.5 py-1 font-mono text-[8px] md:text-[9px] uppercase tracking-wider text-neutral-300"
              >
                {item}
              </li>
            ))}
          </ul>

          <div className="work-reveal">
            <ArrowLink href={link.href} target="_blank" rel="noopener noreferrer" label={link.label} size="sm" />
          </div>
        </div>

        {/* Tampilan proyek: klik untuk membuka. `work-media` dibuka seperti tirai dan `work-media-inner`
            bergeser lebih lambat dari bingkainya (parallax), keduanya oleh timeline scroll di SelectedWork. */}
        <a
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${link.label}: ${project.title}`}
          data-cursor-label={link.label.startsWith('Visit') ? 'Visit site' : 'View code'}
          className="work-media group block w-full md:w-7/12 max-w-3xl"
        >
          {media.type === 'screenshot' ? (
            <BrowserFrame domain={media.domain}>
              {/* Lebih lebar dari bingkainya supaya geseran parallax tidak pernah memperlihatkan tepi */}
              <div className="work-media-inner absolute inset-y-0 -left-[8%] w-[116%]">
                <Image
                  src={media.src}
                  alt={`${project.title} home screen`}
                  fill
                  // Gambar proyek pertama adalah elemen terbesar di halaman, jadi dimuat lebih awal
                  loading={index === 0 ? 'eager' : 'lazy'}
                  sizes="(max-width: 768px) 100vw, 66vw"
                  className="object-cover object-top transition-[scale] duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
              </div>
            </BrowserFrame>
          ) : media.type === 'mobile' ? (
            // Ruang selebar bingkai browser proyek lain, supaya semua panel sama beratnya; ponsel berdiri di tengah
            <div className="relative aspect-16/10">
              <PhoneFrame className="absolute left-1/2 top-1/2 h-[92%] -translate-x-1/2 -translate-y-1/2">
                <Image
                  src={media.src}
                  alt={`${project.title} app screen`}
                  fill
                  loading={index === 0 ? 'eager' : 'lazy'}
                  sizes="(max-width: 768px) 40vw, 16vw"
                  className="object-cover object-top transition-[scale] duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
              </PhoneFrame>
            </div>
          ) : (
            <div className="p-5 md:p-8">
              <LineIllustration type={media.name} className="w-full" />
            </div>
          )}
        </a>
      </div>
    </div>
  );
}
