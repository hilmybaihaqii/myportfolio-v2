import type { HairlineFigureType } from '@/components/illustrations/HairlineFigure';

export const ABOUT_TEXT =
  'I am an engineering student based in Jakarta with a strong interest in technology. I build clean web applications, work with machine learning models, and study how telecommunication networks operate.';

// `figure`: figure Hairline interaktif yang tampil di panel About untuk bidang ini
export const FOCUS_AREAS: { title: string; description: string; figure: HairlineFigureType }[] = [
  {
    title: 'Web Development',
    description: 'I build modern websites and web apps that are clean, fast, and easy to use.',
    figure: 'desk',
  },
  {
    title: 'AI & Machine Learning',
    description: 'I use data to train models that help predict and solve real problems.',
    figure: 'gpu',
  },
  {
    title: 'Network & Telecom',
    description: 'I study how fiber and network systems connect people and services.',
    figure: 'rack',
  },
];
