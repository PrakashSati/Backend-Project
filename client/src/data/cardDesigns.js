// Membership card visual themes. Members pick one on their card page; the admin
// panel showcases all of them. Each `front`/`back` is a raw CSS gradient (used as
// an inline background so it works in the html-to-image PDF export too).
export const CARD_DESIGNS = [
  {
    id: 'emerald',
    name: 'Emerald',
    front: 'linear-gradient(135deg, hsl(216 84% 34%), hsl(176 58% 40%) 55%, hsl(150 62% 40%))',
    back: 'linear-gradient(135deg, hsl(216 84% 26%), hsl(166 55% 24%))',
  },
  {
    id: 'royal',
    name: 'Royal Blue',
    front: 'linear-gradient(135deg, hsl(222 80% 24%), hsl(214 84% 44%) 60%, hsl(199 89% 48%))',
    back: 'linear-gradient(135deg, hsl(222 80% 18%), hsl(210 70% 30%))',
  },
  {
    id: 'violet',
    name: 'Sunset Violet',
    front: 'linear-gradient(135deg, hsl(263 60% 34%), hsl(324 70% 46%) 55%, hsl(18 90% 55%))',
    back: 'linear-gradient(135deg, hsl(263 55% 26%), hsl(320 55% 30%))',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    front: 'linear-gradient(135deg, hsl(222 47% 12%), hsl(215 40% 22%) 60%, hsl(190 70% 38%))',
    back: 'linear-gradient(135deg, hsl(222 47% 9%), hsl(212 38% 18%))',
  },
  {
    id: 'gold',
    name: 'Royal Gold',
    front: 'linear-gradient(135deg, hsl(28 45% 16%), hsl(38 55% 36%) 55%, hsl(45 80% 55%))',
    back: 'linear-gradient(135deg, hsl(28 45% 12%), hsl(36 45% 24%))',
  },
];

export const DEFAULT_CARD_DESIGN = 'emerald';

export const getCardDesign = (id) =>
  CARD_DESIGNS.find((d) => d.id === id) || CARD_DESIGNS[0];
