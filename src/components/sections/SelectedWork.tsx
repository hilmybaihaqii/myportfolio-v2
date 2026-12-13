'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { isMobileViewport } from '@/lib/motion';
import { FEATURED_PROJECTS } from '@/lib/data/projects';
import { SITE } from '@/lib/data/site';
import ProjectCard from './work/ProjectCard';

export default function SelectedWork() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track) return;

      const isMobile = isMobileViewport();
      const getScrollDistance = () => track.scrollWidth - window.innerWidth;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          pin: true,
          // Lenis sudah menghaluskan scroll, jadi scrub dibuat ringan supaya tidak terasa tertinggal
          scrub: 0.5,
          anticipatePin: 1,
          fastScrollEnd: true,
          invalidateOnRefresh: false,
          start: 'top top',
          end: () => `+=${getScrollDistance() + window.innerHeight * (isMobile ? 0.8 : 1.4)}`,
        },
      });

      // 1. INTRO: judul membesar lalu menghilang
      tl.to('.work-intro-title', {
        scale: isMobile ? 8 : 14,
        opacity: 0,
        duration: 1.2,
        ease: 'power2.inOut',
        force3D: true,
      }).to('.work-intro', { opacity: 0, pointerEvents: 'none', duration: 0.4 }, '-=0.4');

      // 2. SCROLL MENDATAR: tiap perpindahan panel memakan 1 satuan waktu timeline
      const steps = FEATURED_PROJECTS.length;
      const panels = gsap.utils.toArray<HTMLElement>('.work-panel');

      tl.addLabel('horizontal')
        .to(track, { x: () => -getScrollDistance(), ease: 'none', duration: steps, force3D: true }, 'horizontal')
        .fromTo('.work-progress', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: steps }, 'horizontal')
        // Nomor besar bergeser berlawanan arah supaya terasa berada di lapisan belakang
        .fromTo(
          '.work-number',
          { xPercent: 18 },
          { xPercent: -18, ease: 'none', duration: steps, force3D: true },
          'horizontal'
        );

      // Isi tiap panel muncul bergantian sesaat sebelum panelnya sampai di tengah layar
      panels.forEach((panel, index) => {
        const arrive = index === 0 ? 'horizontal-=0.6' : `horizontal+=${index - 0.6}`;
        tl.fromTo(
          panel.querySelectorAll('.work-reveal'),
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out' },
          arrive
        );

        // Media terbuka seperti tirai dari kanan, searah datangnya panel. Batasnya sedikit di luar bingkai
        // supaya bayangan bingkai tidak terpotong.
        const media = panel.querySelector('.work-media');
        if (media) {
          tl.fromTo(
            media,
            { clipPath: 'inset(-12% -12% -12% 112%)' },
            { clipPath: 'inset(-12% -12% -12% -12%)', duration: 0.75, ease: 'power3.inOut' },
            arrive
          );
        }

        // Gambar di dalam bingkai bergeser lebih lambat dari panelnya: tepat di tengah saat panel di tengah layar
        const inner = panel.querySelector('.work-media-inner');
        if (inner) {
          tl.fromTo(
            inner,
            { xPercent: 6 },
            { xPercent: -6, ease: 'none', duration: 2, force3D: true },
            index === 0 ? 'horizontal-=1' : `horizontal+=${index - 1}`
          );
        }
      });

      // 3. KOTAK GITHUB mengembang jadi layar penuh
      tl.to(
        '.github-expand-box',
        { width: '100vw', height: '100svh', borderRadius: '0px', duration: 1.4, ease: 'power3.inOut' },
        '+=0.1'
      )
        .to('.work-progress-track', { opacity: 0, duration: 0.3, ease: 'power2.out' }, '<')
        .to('.explore-text', { opacity: 0, duration: 0.3, ease: 'power2.out' }, '-=1.2')
        .fromTo(
          '.github-content',
          { opacity: 0, y: 25 },
          { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', pointerEvents: 'auto' },
          '-=0.4'
        );
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative bg-neutral-950 text-neutral-100 overflow-hidden h-svh min-h-svh w-full select-none"
    >
      {/* Penutup intro */}
      <div className="work-intro absolute inset-0 z-40 flex items-center justify-center bg-neutral-950 pointer-events-auto">
        <h2 className="work-intro-title text-4xl sm:text-6xl md:text-[8rem] lg:text-[10rem] font-light tracking-tighter text-white whitespace-nowrap will-change-transform">
          Selected Works
        </h2>
      </div>

      {/* Panel scroll mendatar */}
      <div ref={trackRef} className="flex w-max h-full will-change-transform bg-neutral-950">
        {FEATURED_PROJECTS.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} total={FEATURED_PROJECTS.length} />
        ))}

        {/* Panel terakhir: kotak GitHub */}
        <div className="relative w-screen h-svh flex items-center justify-center bg-neutral-950 z-30">
          <div
            className="github-expand-box absolute bg-white flex flex-col items-center justify-center overflow-hidden z-20 will-change-[width,height,border-radius]"
            style={{ width: '220px', height: '54px', borderRadius: '999px' }}
          >
            <span className="explore-text absolute font-mono text-[9px] md:text-[10px] text-black uppercase tracking-[0.2em] font-medium z-30 whitespace-nowrap px-6">
              More Projects
            </span>

            <div className="github-content absolute inset-0 opacity-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
              <div className="font-mono text-[9px] md:text-[10px] text-neutral-500 uppercase tracking-[0.25em] mb-3">
                / More Work
              </div>

              <h2 className="text-3xl sm:text-5xl md:text-[5.5rem] font-light tracking-tighter text-black leading-none mb-3 sm:mb-5">
                See More.
              </h2>

              <p className="text-neutral-600 text-xs md:text-sm font-light max-w-md mx-auto mb-6 sm:mb-8 leading-relaxed px-4">
                See the full source code, models, and other projects on my GitHub.
              </p>

              <a
                href={SITE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-4 font-mono text-[10px] md:text-xs text-black uppercase tracking-[0.25em] cursor-pointer"
              >
                <span className="relative py-1 border-b border-black/30 group-hover:border-black transition-colors duration-300">
                  Visit Profile
                </span>

                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-black text-white shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110">
                  <svg
                    className="w-3 h-3 -rotate-45 transition-transform duration-300 group-hover:rotate-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path strokeLinecap="square" strokeLinejoin="miter" d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
