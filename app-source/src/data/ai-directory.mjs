// Dec 6 2026: the AI directory. Three tools we built, each with a short demo and a plain "why buy it".
// The existing AI PowerToys pick (picks.json, id ai-powertoys) is enriched here by id, never duplicated.
// Dec 6 pricing, Joseph's ranges from his call: single apps $29 to $49, all-tools bundle around $149,
// done-for-you setup from $500, consulting $500 to $2,000 a month.
// Dec 7 2026: Joseph said agents set prices, not him. Prices below come from product research
// (/mnt/project-files/marketplace/pricing-research-2026-12-07.md). Each item has price a and price b:
// half of visitors see a, half see b, and every sign-up records which, so the pricing agent keeps the winner.
// The CEO agent makes the final call; nothing is charged until Joseph says yes to going live.
export const AI_DIR = {
  'ai-powertoys': {
    n: 1, rail: 'AI PowerToys', short: '$39', price: { a: '$39', b: '$49' }, demo: 'drag', interest: 'AI PowerToys',
    status: 'First 10 subscribers get it free',
    promise: { a: 'Let your AI agent finish the job', b: 'Your AI agent stops getting stuck on drags and uploads' },
    cta: { a: 'Get it free: subscribe', b: 'Join the free first 10' },
    why: 'Desktop helpers that let your AI agent drag, upload files and clear blocking windows, so it finishes the job.',
    whyBuy: [
      'Does the drags and file pickers that AI agents often fail at.',
      'One hotkey saves a drop spot, another drags to it.',
      'Fills open file pickers and moves windows in the way.',
      'Runs on your own Windows computer, so files stay with you.',
    ],
    buy: 'You run AI agents on a Windows computer every day.',
    skip: "You don't use AI agents on a computer.",
  },
  'one-click-shortcuts': {
    n: 2, rail: 'One-click shortcuts', short: '$29', price: { a: '$29', b: '$39' }, demo: 'type', interest: 'One-click shortcuts',
    status: 'Opening soon',
    promise: { a: 'Your best prompts, one short code away', b: 'Stop typing the same prompts every day' },
    cta: { a: 'Tell me when it opens', b: 'Save my spot' },
    whyBuy: [
      'Your best prompts and replies, one short code away, in any app.',
      'Light, full and deep versions of each prompt, so you choose how much the AI does.',
      'One shared shortcut file: change it on one computer and every computer has it.',
      'Starts with Windows, so it is always ready.',
    ],
  },
  'eech': {
    n: 3, rail: 'Coworker Harness', short: '$49', price: { a: '$49', b: '$39' }, demo: 'agent', interest: 'Coworker Harness',
    status: 'Early access, opening soon',
    promise: { a: 'An AI coworker that does the clicking for you', b: 'Give it a goal. Watch it work on your computer.' },
    cta: { a: 'Tell me when it opens', b: 'Save my early access spot' },
    whyBuy: [
      'Give it a goal and it works through the steps on your own computer.',
      "A fast decision model picks each button, so simple steps don't wait on a big AI.",
      'Works with AI PowerToys for drags, uploads and windows.',
      'It writes down what it did and why, and waits for your yes on anything risky.',
    ],
  },
  'ai-consulting': {
    n: 4, rail: 'Trend consulting', short: 'From $500 a month', price: { a: '$500 a month', b: '$750 a month' }, demo: 'brief', interest: 'AI trend consulting',
    status: 'Monthly membership, limited spots', service: true,
    promise: { a: 'Stay ahead of AI without reading everything', b: 'One call a month keeps your business ahead of AI' },
    cta: { a: 'Ask about a spot', b: 'Request my first call' },
    whyBuy: [
      'Stay ahead of AI without reading everything: we track it and tell you what matters.',
      'Every month: a strategy call and a written trend briefing for your business.',
      'Top tier: weekly calls, and we build the tools with you.',
      'Booking, briefings and follow-ups arrive on their own; the calls are with a person.',
    ],
    offers: [['Monthly', '{price}', 'Strategy call and trend briefing'], ['Weekly', '$2,000 a month', 'Weekly calls and builds']],
  },
};
export const OFFERS = { bundle: { a: '$99', b: '$109' }, setup: { a: '$500', b: '$750' } };
export const DIR_PICKS = [
  {
    id: 'one-click-shortcuts', chakra: 'solar', kind: 'eproduct', tier: 'Price soon',
    title: 'One-click shortcuts',
    why: 'Type a few keys and get a full AI prompt or reply. One shortcut file works on every computer you own.',
    buy: 'You type the same prompts and replies every day.',
    skip: 'You rarely use AI or type the same thing twice.',
    occasions: [], speed: 'instant', signals: ['made', 'aidir'], owned_by_us: true, example: false,
    tags: ['ai', 'tools', 'productivity', 'desktop', 'shortcuts', 'prompts'], url: null, for: 'all',
  },
  {
    id: 'eech', chakra: 'solar', kind: 'eproduct', tier: 'Price soon',
    title: 'Evolve Earth Coworker Harness',
    why: 'An AI coworker that uses your computer for you: it looks at the screen, decides, clicks and checks its own work.',
    buy: 'You want AI to do computer work, not just talk about it.',
    skip: 'You want a finished app with no setup today.',
    occasions: [], speed: 'week', signals: ['made', 'aidir'], owned_by_us: true, example: false,
    tags: ['ai', 'tools', 'productivity', 'desktop', 'agents', 'computer use'], url: null, for: 'all',
  },
  {
    id: 'ai-consulting', chakra: 'thirdeye', kind: 'service', tier: 'Price soon',
    title: 'AI trend consulting',
    why: 'A monthly membership for business owners and AI builders who want to stay ahead of the trend, with a real person on the calls.',
    buy: 'You run a business or build with AI and want a guide.',
    skip: 'You only want a tool, not advice.',
    occasions: [], speed: 'week', signals: ['made', 'aidir'], owned_by_us: true, example: false,
    tags: ['ai', 'consulting', 'strategy', 'business', 'trends', 'coaching'], url: null, for: 'all',
  },
];
export function withDirectory(list) {
  const out = list.map(p => {
    const d = AI_DIR[p.id]; if (!d) return p;
    const { why, buy, skip, ...dir } = d;
    return { ...p, why: why || p.why, buy: buy || p.buy, skip: skip || p.skip, signals: [...new Set([...(p.signals || []), 'made', 'aidir'])], dir };
  });
  for (const p of DIR_PICKS) if (!out.some(x => x.id === p.id)) out.push({ ...p, dir: AI_DIR[p.id] });
  return out;
}
