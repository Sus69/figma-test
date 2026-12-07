export type StackTone = 'ink' | 'cream' | 'crimson';

export type StackFace = {
  index: string;
  eyebrow: string;
  title: string[];
  label: string;
  tone: StackTone;
  vacant?: boolean;
};

export type StackCard = {
  id: string;
  front: StackFace;
  back: StackFace;
};

/**
 * Nine cards, front side first. The human hand is dealt in reverse, so the
 * card that ends on top of it is the first entry here — that is where the
 * vacant slot sits, and it is the card the section leaves through. The
 * pairing across sides is arbitrary on purpose: a card is only ever seen on
 * one side at a time, and this order is what makes both hands read 01 to 09.
 */
export const stackCards: StackCard[] = [
  {
    id: 'python',
    front: { index: '01', eyebrow: '01 / Language', title: ['Python'], label: 'Libraries & data', tone: 'ink' },
    back: { index: '', eyebrow: '', title: [], label: '', tone: 'ink', vacant: true },
  },
  {
    id: 'react',
    front: { index: '02', eyebrow: '02 / Framework', title: ['React'], label: 'Components', tone: 'cream' },
    back: { index: '08', eyebrow: '08 / Human', title: ['Leadership'], label: 'Sets the direction, not the pace', tone: 'cream' },
  },
  {
    id: 'node',
    front: { index: '03', eyebrow: '03 / Runtime', title: ['Node'], label: 'Server-side', tone: 'crimson' },
    back: { index: '07', eyebrow: '07 / Human', title: ['Problem', 'solving'], label: 'Reproduce it, then fix it', tone: 'ink' },
  },
  {
    id: 'next',
    front: { index: '04', eyebrow: '04 / Framework', title: ['Next'], label: 'Full-stack', tone: 'ink' },
    back: { index: '06', eyebrow: '06 / Human', title: ['Reliability'], label: 'The data stays true', tone: 'cream' },
  },
  {
    id: 'figma',
    front: { index: '05', eyebrow: '05 / Design', title: ['Figma'], label: 'Design to code', tone: 'cream' },
    back: { index: '05', eyebrow: '05 / Human', title: ['Collaboration'], label: 'Design to deploy', tone: 'crimson' },
  },
  {
    id: 'supabase',
    front: { index: '06', eyebrow: '06 / Backend', title: ['Supabase'], label: 'Auth & data', tone: 'crimson' },
    back: { index: '04', eyebrow: '04 / Human', title: ['Adaptability'], label: 'New stack, same week', tone: 'ink' },
  },
  {
    id: 'javascript',
    front: { index: '07', eyebrow: '07 / Language', title: ['Java', 'Script'], label: 'The browser', tone: 'ink' },
    back: { index: '03', eyebrow: '03 / Human', title: ['Ownership'], label: 'Picks it up, closes it', tone: 'cream' },
  },
  {
    id: 'typescript',
    front: { index: '08', eyebrow: '08 / Language', title: ['Type', 'Script'], label: 'Types', tone: 'cream' },
    back: { index: '02', eyebrow: '02 / Human', title: ['Team', 'player'], label: 'No ego in the repo', tone: 'ink' },
  },
  {
    id: 'sql',
    front: { index: '09', eyebrow: '09 / Data', title: ['SQL'], label: 'Queries', tone: 'crimson' },
    back: { index: '01', eyebrow: '01 / Human', title: ['Communication'], label: 'Plain words, on time', tone: 'cream' },
  },
];