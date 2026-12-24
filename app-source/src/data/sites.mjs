// Dec 7 2026: one master marketplace, many websites. Each site shows only its own listings, in its own chakra look,
// and its "Sell here" form becomes that site's sign-up for sellers. Same code for every site: add a site here, nothing else.
// A site turns on by its own web address (hostname) or, on a preview, with ?site=<key>.
// Prices: our own listings have no price until the pricing agents set one; sellers set their own.
export const SITES = {
  poweryogadiet: {
    host: 'poweryogadiet.com', name: 'Power Yoga Diet', chakra: 'solar', strength: 'bright',
    tagline: 'Practitioners, food and practice for your element',
    sellerWord: 'practitioner',
    categories: ['Element coaches', 'Bodywork and oil massage', 'Cooks and meal plans', 'Herbs and oils (third-party tested only)', 'Breath and stillness teachers'],
    elements: ['Wind', 'Fire', 'Earth', 'All three'],
    proofNote: 'Your training, or for herbs and oils a third-party lab test',
    referral: null,   // stays empty until the referral levels pass the legal check and Joseph picks a tracking tool
  },
};
