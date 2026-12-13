import type { IllustrationType } from "@/components/illustrations";

// Tampilan proyek: screenshot situs (bingkai browser), screenshot aplikasi mobile (bingkai ponsel),
// atau ilustrasi garis jika belum ada gambarnya
export type ProjectMedia =
  | { type: "screenshot"; src: string; domain: string }
  | { type: "mobile"; src: string }
  | { type: "illustration"; name: IllustrationType };

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  description: string;
  tech: string[];
  media: ProjectMedia;
  link: { label: string; href: string };
}

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: "citra-banjir",
    title: "Citra Banjir",
    category: "Web GIS & Early Warning System",
    description:
      "A real-time flood warning system with interactive maps and live monitoring for Kabupaten Bandung.",
    tech: ["Next.js", "Leaflet", "Tailwind CSS"],
    media: {
      type: "screenshot",
      src: "/images/projects/citrabanjir.png",
      domain: "citrabanjir.id",
    },
    link: { label: "Visit Site", href: "https://citrabanjir.id" },
  },
  {
    id: "cardivex",
    title: "Toxicity Predictor",
    category: "Machine Learning Platform",
    description:
      "An animal-free platform that predicts heart-related drug toxicity using stacking ensembles and consensus voting.",
    tech: ["Python", "Scikit-learn", "Consensus Voting", "SHAP"],
    media: {
      type: "screenshot",
      src: "/images/projects/cardivex.png",
      domain: "cardivex.tech",
    },
    link: { label: "Visit Site", href: "https://www.cardivex.tech" },
  },
  {
    id: "splitbill",
    title: "SplitBill",
    category: "Web App",
    description:
      "A web app that makes it easy to split bills with friends, family, or coworkers.",
    tech: ["Next.js", "Firebase"],
    media: {
      type: "screenshot",
      src: "/images/projects/splitbill.jpg",
      domain: "splitbill-pro.vercel.app",
    },
    link: { label: "Visit Site", href: "https://splitbill-pro.vercel.app/" },
  },
  {
    id: "dmouv",
    title: "D-Mouv",
    category: "Mobile App / Smart Room",
    description:
      "A mobile app for a smart room system that turns the lights and fan on when someone is in the room and off when it is empty. I built the mobile frontend.",
    tech: ["React Native", "Expo", "TypeScript"],
    media: { type: "illustration", name: "dmouv" },
    link: {
      label: "View Repository",
      href: "https://github.com/hilmybaihaqii/fe-dmouv",
    },
  },
  {
    id: "mira",
    title: "Mira",
    category: "Mobile App / Study Companion",
    description:
      "A Flutter study companion that brings proven methods like Second Brain notes and the Pomodoro technique into one app, with a Google Gemini AI assistant, chat, and posts to share with other learners. I built the frontend and integrations.",
    tech: ["Flutter", "Dart", "Google Gemini"],
    media: { type: "mobile", src: "/images/projects/mira-app-home.png" },
    link: { label: "View Repository", href: "https://github.com/hilmybaihaqii/mira-app.git" },
  },
];
