export interface DocumentationItem {
  image: string;
  caption: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  start: string;
  end: string | null;
  highlights: string[];
  skills: string[];
  docs: DocumentationItem[];
}

export const experiencesData: ExperienceItem[] = [
  {
    id: 'ieee-epics',
    role: 'Lead Frontend Developer',
    organization: 'IEEE EPICS',
    location: 'Bandung, Indonesia',
    start: '2025-11',
    end: null,
    highlights: [
      'Design the UI/UX for the Citra Banjir platform.',
      'Integrate the frontend with backend services.',
    ],
    skills: ['UI/UX Design', 'Frontend Development', 'Backend Integration'],
    docs: [
      {
        image: '/images/docs/EPICS 1.jpeg',
        caption: 'IEEE EPICS documentation 1',
      },
      {
        image: '/images/docs/EPICS 2.jpeg',
        caption: 'IEEE EPICS documentation 2',
      },
            {
        image: '/images/docs/EPICS 3.jpeg',
        caption: 'IEEE EPICS documentation 3',
      },
            {
        image: '/images/docs/EPICS 4.jpeg',
        caption: 'IEEE EPICS documentation 4',
      },
    ],
  },
  {
    id: 'cps-lab',
    role: 'Research Assistant & Public Relations',
    organization: 'Cyber Physical System Laboratory',
    location: 'Bandung, Indonesia',
    start: '2025-08',
    end: null,
    highlights: [
      'Developing Mobile Application called D Mouv',
      'Manage academic outreach with other labs.',
    ],
    skills: ['Web Development', 'IoT Architecture', 'Machine Learning'],
    docs: [
      {
        image: '/images/docs/CPS 1.jpeg',
        caption: 'CPS DOCUMENTATION 1',
      },
      {
        image: '/images/docs/CPS 2.jpeg',
        caption: 'CPS DOCUMENTATION 2',
      },
      {
        image: '/images/docs/CPS 3.jpeg',
        caption: 'CPS DOCUMENTATION 3',
      },
      {
        image: '/images/docs/CPS 4.jpeg',
        caption: 'CPS DOCUMENTATION 4',
      },
      {
        image: '/images/docs/CPS 5.jpeg',
        caption: 'CPS DOCUMENTATION 5',
      },
    ],
  },
  {
    id: 'telkom-infra',
    role: 'Virtualization & SDN Operation Intern',
    organization: 'PT Telkom Infrastruktur Indonesia',
    location: 'Jakarta, Indonesia',
    start: '2026-06',
    end: '2026-08',
    highlights: [
      'Supported daily operations for virtualization and software-defined networking (SDN).',
      'Monitored network telemetry.',
      'Helped manage optical backbone networks.',
    ],
    skills: ['SDN Operations', 'Virtualization', 'Network Architecture'],
    docs: [
      {
        image: '/images/docs/INFRA 1.jpeg',
        caption: 'INFRA DOCUMNETATION 1',
      },
      {
        image: '/images/docs/INFRA 2.jpeg',
        caption: 'INFRA DOCUMNETATION 2',
      },
      {
        image: '/images/docs/INFRA 3.jpeg',
        caption: 'INFRA DOCUMNETATION 3',
      },
      {
        image: '/images/docs/INFRA 4.jpeg',
        caption: 'INFRA DOCUMNETATION 4',
      },
      {
        image: '/images/docs/INFRA 5.jpeg',
        caption: 'INFRA DOCUMNETATION 5',
      },
    ],
  },
  {
    id: 'sri-eshwar',
    role: 'International Internship Programme 2025',
    organization: 'Sri Eshwar College of Engineering',
    location: 'Coimbatore, India',
    start: '2025-07',
    end: '2025-08',
    highlights: [
      'Joined an intensive international research collaboration.',
      'Learn about Machine Learning'
    ],
    skills: ['Global Collaboration', 'Machine Learning'],
    docs: [
      {
        image: '/images/docs/INDIA 1.jpeg',
        caption: 'INDIA DOCUMENTATION 1',
      },
      {
        image: '/images/docs/INDIA 2.jpeg',
        caption: 'INDIA DOCUMENTATION 2',
      },
      {
        image: '/images/docs/INDIA 3.jpeg',
        caption: 'INDIA DOCUMENTATION 3',
      },
      {
        image: '/images/docs/INDIA 4.jpeg',
        caption: 'INDIA DOCUMENTATION 4',
      },
    ],
  },
];

export const sortedExperiences = [...experiencesData].sort((a, b) => {
  if (!a.end !== !b.end) return a.end ? 1 : -1;
  return (b.end ?? b.start).localeCompare(a.end ?? a.start);
});

const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' });

const formatMonth = (value: string) => {
  const [year, month] = value.split('-').map(Number);
  return monthFormatter.format(new Date(year, month - 1, 1));
};

export const formatPeriod = ({ start, end }: Pick<ExperienceItem, 'start' | 'end'>) =>
  `${formatMonth(start)} – ${end ? formatMonth(end) : 'Present'}`;
