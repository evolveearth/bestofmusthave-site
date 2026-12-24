// Dec 7 2026: tests on the full product page (the deepest zoom level, a one-screen squeeze page).
// Every visitor is put in one version of each test and keeps it on later visits. Each sign-up records the versions it saw.
// The marketing agent (thirdeye.bestofmusthave.marketing, charter in /mnt/project-files/marketplace/agents/) reads the
// sign-ups every 2 weeks, moves traffic toward the winner by editing "share" below (winner 0.8, challenger 0.2),
// writes the next challenger, and posts the change to Slack for the CEO agent. Nothing here is charged.
// Add ?ab=h-b.c-a.l-b to a link to see one exact mix.
export const SQ_TESTS = {
  h: { name: 'Headline', share: { a: 0.5, b: 0.5 }, a: 'Promise the result', b: 'Name the problem it ends' },
  c: { name: 'Button words', share: { a: 0.5, b: 0.5 }, a: 'Plain next step', b: 'Personal next step' },
  l: { name: 'Layout', share: { a: 0.5, b: 0.5 }, a: 'Picture on the left', b: 'Picture on the right' },
};
// The 12 selling principles each part of the page is built on. Honest only: no fake scarcity, reviews or numbers.
export const SQ_PRINCIPLES = [
  ['promise', 'One clear promise', 'The headline says the one result you get.'],
  ['show', 'Show, then tell', 'A working demo or a real photo comes first.'],
  ['benefits', 'Benefits over features', 'Three lines on what changes for you.'],
  ['specific', 'Be specific', 'Exact prices and exactly what is included.'],
  ['fit', 'Honest fit check', 'Who it is for and who should skip it.'],
  ['anchor', 'Contrast', 'The single item next to the bundle and the done-for-you option.'],
  ['gift', 'Give first', 'A free demo, or a free copy when that offer is real.'],
  ['risk', 'Take the risk away', 'Nothing is charged here; you get an email, not a bill.'],
  ['authority', 'Who stands behind it', 'Made or chosen by the team that curates this site.'],
  ['real-limit', 'Real limits only', 'A limit is shown only when it is true, such as the first 10 free copies.'],
  ['one-action', 'One action', 'One main button; everything else is quieter.'],
  ['path', 'Eye path', 'Picture, headline, benefits, price, button, in that order.'],
];
