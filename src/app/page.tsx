import Navbar from '@/components/sections/Navbar';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import TechMarquee from '@/components/sections/TechMarquee';
import Experience from '@/components/sections/Experience';
import SelectedWork from '@/components/sections/SelectedWork';
import Contact from '@/components/sections/Contact';
import Footer from '@/components/sections/Footer';
import StorySequence from '@/components/ui/StorySequence';
import { HERO_STORY, EXPERIENCE_STORY, CONTACT_STORY } from '@/lib/data/story';

// PENTING: section yang di-pin (Hero, StorySequence, SelectedWork) harus tetap berupa
// komponen saudara dengan urutan sesuai tampilan, supaya ScrollTrigger menghitung posisinya dengan benar.
export default function Home() {
  return (
    <div className="relative min-h-svh bg-background text-foreground selection:bg-neutral-800 selection:text-neutral-100">
      <Navbar />

      <main id="main-content">
        {/* 1. Perkenalan */}
        <Hero />
        <StorySequence lines={HERO_STORY} />
        <About />
        <TechMarquee />

        {/* 2. Pengalaman */}
        <StorySequence id="experience" lines={EXPERIENCE_STORY} />
        <Experience />

        {/* 3. Proyek pilihan */}
        <SelectedWork />

        {/* 4. Kontak */}
        <StorySequence lines={CONTACT_STORY} textClassName="text-neutral-200" />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}
