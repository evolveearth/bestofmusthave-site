// Server-side catalogue for on-site checkout at gifts.bestofmusthave.com. Only items whose price already lives in Stripe
// (signed off by the CFO) are sellable. amount is copied from that Stripe price and used only in Stripe test mode.
export const CATALOG = {
  'ai-drag-bridge': {
    name: 'Universal AI Drag Bridge',
    price: 'price_1UdUb8KxhtIfocFAMnVu1jHA', // live price, $19 one-time, product prod_VeoDPsVTVwYmAn (Best of Must Have)
    amount: 1900,
    download: 'https://drive.google.com/uc?export=download&id=1dvMc3DTCVPIhfVVKscPO0ive3Xxl8YNi'
  }
};
