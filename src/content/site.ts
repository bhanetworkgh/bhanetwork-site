/**
 * Site-wide copy: the nav, the footer and each page's <head>.
 *
 * Everything a visitor reads that is not about vFarm lives in src/content/, so
 * it can be edited without touching a component. Anything about vFarm — its
 * headline, subhead, calls to action, claims and state — comes from
 * public/landing-config.json and nowhere else.
 */

export const SITE_URL = 'https://bhanetwork.org';
export const SITE_NAME = 'Bays Horizon Network';

/** The Open Graph / Twitter image every page shares. A brand card, not a vFarm image. */
export const OG_IMAGE = `${SITE_URL}/og-v4.png`; /* v4 (1 Nov 2026): the 31 Oct redesign's look (forest, butter, Geist) with Jason's approved headline and the A render, labelled a concept render; a new name so link previews drop the cached v3 card */

/** Who we are, for search engines (schema.org Organization). Only facts we can stand behind. */
export const ORGANIZATION = {
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/icon-512.png`,
  email: 'support@bhanetwork.org',
  telephone: '+1-971-588-5823',
  description:
    'The building side of Bays Horizon: the team, the experiments and the AI engine behind the monitored vFarm.',
};

export const nav = {
  /* FAQ is a section of Home; the nav scrolls to it. Support replaced Team in the nav (Destiny, 8 Nov 2026); Team stays in the footer. */
  links: [
    { id: 'home', to: '/', label: 'Home' },
    { id: 'vfarm', to: '/vfarm', label: 'vFarm' },
    { id: 'faq', to: '/#faq', label: 'FAQ' },
    { id: 'support', to: '/support', label: 'Support' },
  ],
  cta: { to: '/vfarm#signup', label: 'Join vFarm early access' },
  /* The way into vFarm: the sign-up page in the vFarm app (open from 9 Dec 2026). */
  /* The way into vFarm Early Access: the on-site form on /vfarm, which posts to the n8n intake (early_access_endpoint). Not the app sign-up (Jason, 15 Dec 2026). */
  getStarted: { to: '/vfarm#signup', label: 'Get started' },
  menuLabel: 'Menu',
  closeMenuLabel: 'Close menu',
};

export const footer = {
  line: 'Building the monitored vFarm in public.',
  /* The glass card's line, in VerdaAgro's rhythm, grounded in what we do (Destiny, 31 Oct 2026). */
  motto: ['Driven by first principles.', 'Grounded in real crops.', 'Focused on results.'],
  textLabel: 'Text',
  linksLabel: 'Useful links',
  updates: {
    heading: 'Get vFarm updates',
    body: 'Builds, system diagrams and monthly progress, by email. Join Early Access to get them.',
    button: { to: '/vfarm#signup', label: 'Join Early Access' },
  },
  backToTop: 'Back to top',
  groups: [
    {
      label: 'Site',
      links: [
        { to: '/', label: 'Home' },
        { to: '/vfarm', label: 'vFarm' },
        { to: '/#team', label: 'Team' },
        { to: '/#faq', label: 'FAQ' },
        { to: '/login', label: 'Sign in' },
      ],
    },
    {
      label: 'Company',
      links: [
        { to: '/support', label: 'Support' },
        { to: '/privacy', label: 'Privacy' },
        { to: '/terms', label: 'Terms' },
      ],
    },
  ],
  contactLabel: 'Contact',
  email: 'support@bhanetwork.org',
  /**
   * Text-message opt-in for "Bays Horizon SMS Customer Care" (12 Oct 2026).
   * This is the public call to action the Twilio A2P campaign for (971)
   * 588-5823 points reviewers to: keyword opt-in, with the disclosures next to
   * the number. Keep it word for word with the campaign's Message Flow, opt-in
   * message and the Terms page; change all three together or none.
   */
  sms: {
    label: 'Customer care by text',
    before: 'Text ',
    keyword: 'START',
    to: ' to ',
    number: '(971) 588-5823',
    href: 'sms:+19715885823?&body=START',
    after:
      ' to get Bays Horizon SMS Customer Care: replies to your questions and updates about your enquiry or account. Message frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help. No marketing messages.',
    termsLabel: 'Terms',
    privacyLabel: 'Privacy',
  },
  /**
   * Social pages. A page with an `href` is live and links out; one without is
   * not set up yet and is shown as "soon", never as a dead link. Add the href
   * here when a page goes live and it becomes a link everywhere the footer is.
   */
  socialLabel: 'Follow',
  socialSoon: 'soon',
  social: [
    { id: 'facebook', label: 'Facebook', handle: 'BHA Network', href: 'https://www.facebook.com/share/1JacxK77Fn/' },
    { id: 'instagram', label: 'Instagram', handle: '@bayshorizonnetwork', href: 'https://www.instagram.com/bayshorizonnetwork/' },
    { id: 'linkedin', label: 'LinkedIn', handle: 'BHA Vertical Farm', href: 'https://www.linkedin.com/company/bha-vertical-farm' },
    { id: 'x', label: 'X', handle: '@bha_vfarm', href: 'https://x.com/bha_vfarm' },
    { id: 'tiktok', label: 'TikTok', handle: '@bays.horizon.netwo', href: 'https://www.tiktok.com/@bays.horizon.netwo' },
  ],
  copyright: '© 2026 Bays Horizon Network',
  launch: 'vFarm build milestone · Oct 31.',
  watermark: 'Bays Horizon',
};

/** Per-page <head> copy. /vfarm's comes from landing-config (see src/lib/meta.ts). */
export const meta = {
  home: {
    title: 'Bays Horizon Network | Building the monitored vFarm in public',
    description:
      'We are wiring a real vertical farm to an AI engine that watches every growing cycle, logs errors in public, and uses that data to tighten the next run.',
  },
  privacy: {
    title: 'Privacy | Bays Horizon Network',
    description:
      'What Bays Horizon Network collects through the vFarm early-access form and through customer care by text and phone, why, where it goes and how to have it removed.',
  },
  terms: {
    title: 'Terms and Conditions | Bays Horizon Network',
    description:
      'Terms for Bays Horizon SMS Customer Care: what the text-message program is, message frequency, cost, how to opt out and how to get help.',
  },
  joinAssist: {
    title: 'Join vFarm Assist | Bays Horizon Network',
    description:
      'Join vFarm Assist, our automated assistant for vFarm owners, to get updates and support about your vFarm by text, WhatsApp and email.',
  },
  support: {
    title: 'Support | Bays Horizon Network',
    description:
      'How to reach Bays Horizon Network: call or text (971) 588-5823 or email support@bhanetwork.org. What Genie, our automated assistant, can and cannot do, and how to reach a person.',
  },
  login: {
    title: 'Sign in | Bays Horizon Network',
    description: 'vFarm owner accounts open when the first farms are installed.',
  },
  vfarmFallbackTitle: 'vFarm | Bays Horizon Network',
  notFound: {
    title: 'Page not found | Bays Horizon Network',
    description: 'That page does not exist.',
  },
};

/** The launch countdown, shared by Home and /vfarm. */
export const countdown = {
  label: 'vFarm build milestone',
  dateLabel: 'Oct 31',
  units: { days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds' },
  daysToGo: (n: number) => `${n} ${n === 1 ? 'day' : 'days'} to go`,
};

/** The vFarm app's own sign-in; /login on this site sends people there. */
export const VFARM_SIGN_IN = 'https://vfarm.bhanetwork.org/app/login';

/** /login: kept only for its text while it sends people to the vFarm app. */
export const login = {
  eyebrow: 'vFarm owners',
  heading: 'Sign in to your vFarm.',
  body: 'Owner accounts open when the first vFarm farms are installed. You will sign in here to see your farm: its crops, its sensors, its history and what the engine has learned from it.',
  status: 'Taking you to vFarm',
  points: [
    'One account per farm, scoped to your own farm only.',
    'Live readings and alerts from your farm, as the monitoring records them.',
    'A chat assistant that answers questions about your farm.',
  ],
  primary: { to: '/vfarm#signup', label: 'Join Early Access' },
  secondary: { to: '/', label: 'Back to Home' },
  note: 'Early Access members hear first when accounts open.',
};

export const notFound = {
  eyebrow: '404',
  heading: "That page isn't here.",
  body: 'The link may be old, or the address mistyped.',
  home: 'Back to Home',
};
