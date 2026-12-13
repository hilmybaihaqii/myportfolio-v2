export interface TechItem {
  name: string;
  url: string;
}

// Setiap array = satu baris marquee
export const TECH_ROWS: TechItem[][] = [
  [
    { name: 'Next.js', url: 'https://nextjs.org' },
    { name: 'TypeScript', url: 'https://www.typescriptlang.org' },
    { name: 'React', url: 'https://react.dev' },
    { name: 'Tailwind CSS', url: 'https://tailwindcss.com' },
    { name: 'GSAP', url: 'https://gsap.com' },
    { name: 'Node.js', url: 'https://nodejs.org' },
    { name: 'FastAPI', url: 'https://fastapi.tiangolo.com' },
    { name: 'Python', url: 'https://www.python.org' },
  ],
  [
    { name: 'Scikit-learn', url: 'https://scikit-learn.org' },
    { name: 'Leaflet', url: 'https://leafletjs.com' },
    { name: 'Firebase', url: 'https://firebase.google.com' },
    { name: 'ESP32 / Arduino', url: 'https://www.espressif.com' },
    { name: 'OptiSystem', url: 'https://optiwave.com/optisystem-overview' },
    { name: 'CST Studio', url: 'https://www.3ds.com/products/simulia/cst-studio-suite' },
    { name: 'Figma', url: 'https://www.figma.com' },
    { name: 'Git', url: 'https://git-scm.com' },
  ],
];
