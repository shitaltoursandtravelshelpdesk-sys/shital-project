/** Brand palette, matched to the Shital Tours website. */
export const brand = {
  // Hero blue gradient (left → right)
  heroDeep: '#06618F',
  heroMid: '#0582B3',
  heroLight: '#06ABDB',
  // Footer / navbar navy-teal gradient
  navy: '#0A2F52',
  navy2: '#0D4A73',
  teal2: '#0F6A85',
  teal: '#138A90',
  // Champagne (cards and sections), lightest → darkest
  cream: '#F6EFE4',
  champagne1: '#E6DCCB',
  champagne2: '#CFC1AB',
  champagne3: '#AD9C84',
  champagne4: '#968672',
  // Map pins and dotted lines
  gold: '#F4C66B',
} as const;

export const gradients = {
  hero: [brand.heroDeep, brand.heroMid, brand.heroLight],
  heroStops: [0, 0.45, 1],
  footer: [brand.navy, brand.navy2, brand.teal2, brand.teal],
  footerStops: [0, 0.35, 0.7, 1],
} as const;

export const colors = {
  primary: brand.heroDeep,
  background: '#FFFFFF',
  card: brand.cream,
  highlight: '#E3F3FA',
  border: brand.champagne1,
  textPrimary: brand.navy,
  textSecondary: '#5E6B7A',
  white: '#FFFFFF',
  online: '#22C55E',
  offline: '#CBD5E1',
  danger: '#DC2626',
  pin: brand.gold,
  dot: brand.heroLight,
  disabledBg: '#E5E7EB',
  disabledText: '#9CA3AF',
  avatar: brand.champagne2,
  pendingBg: '#FDF3DF',
  pendingText: '#B7791F',
  pendingBorder: brand.gold,
  acceptedBg: '#DCFCE7',
  acceptedText: '#15803D',
  acceptedBorder: '#86EFAC',
  shadow: brand.navy,
  success: '#16A34A',
  successBg: '#E7F7EC',
  successBorder: '#A7E3B8',
  dangerRed: '#E53935',
  secondaryBg: '#E8F5FB',
  secondaryBorder: '#9FD6EC',
  routeBlue: brand.heroMid,
} as const;
