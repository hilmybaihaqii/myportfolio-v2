export const SITE = {
  name: 'Hilmy Baihaqi',
  monogram: 'HB.',
  email: 'hilmybaihaqi08@gmail.com',
  github: 'https://github.com/hilmybaihaqii',
  timeZone: 'Asia/Jakarta',
  timeZoneLabel: 'WIB',
} as const;

export type SocialId = 'github' | 'linkedin' | 'email';

export interface SocialLink {
  id: SocialId;
  label: string;
  href: string;
}

// Dipakai oleh Navbar & Footer
export const SOCIAL_LINKS: SocialLink[] = [
  { id: 'github', label: 'GitHub', href: SITE.github },
  { id: 'linkedin', label: 'LinkedIn', href: 'https://linkedin.com' },
  { id: 'email', label: 'Email', href: `mailto:${SITE.email}` },
];

export interface ContactChannel {
  name: string;
  handle: string;
  role: string;
  href: string;
}

// Dipakai oleh section Contact
export const CONTACT_CHANNELS: ContactChannel[] = [
  {
    name: 'LinkedIn',
    handle: 'in/hilmybaihaqi',
    role: 'Professional Network',
    href: 'https://linkedin.com',
  },
  {
    name: 'GitHub',
    handle: '@hilmybaihaqii',
    role: 'Code & Projects',
    href: SITE.github,
  },
  {
    name: 'Instagram',
    handle: '@hilmybaihaaqi_',
    role: 'Photos & Updates',
    href: 'https://instagram.com',
  },
];

export const NAV_LINKS = [
  { label: 'About', href: '#hero', code: '01' },
  { label: 'Experience', href: '#experience', code: '02' },
  { label: 'Selected Work', href: '#work', code: '03' },
  { label: 'Contact', href: '#contact', code: '04' },
];
