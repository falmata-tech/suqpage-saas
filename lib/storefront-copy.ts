/** Platform copy only. Merchant content never goes through this vocabulary. */
export const MARKET_STOREFRONT_COPY = {
  title: "Digital showrooms from Africa’s producers",
  description: "See how producers work and what they make. Check listed prices, availability and how much they can supply.",
} as const;

/** Keep the phone introduction compact while the map is in use. */
export const MARKET_COMPACT_COPY = {
  title: MARKET_STOREFRONT_COPY.title,
} as const;

export const SHOWROOM_PRODUCER_ACTION = "Create your showroom";

export const ABOUT_INTRO = "AfricMade is home to digital showrooms for Africa’s producers. See what they make and contact them directly.";

export const ABOUT_STOREFRONT_SECTIONS = [
  {
    id: "customers", label: "For buyers", title: "Find a producer for your order",
    description: "Visit the showrooms of farms, workshops and factories. You can browse without an account.",
    action: "Explore the map",
    benefits: [
      { icon: "shop", title: "See how they produce", description: "Read the producer’s story and see photos or videos of their work when they share them." },
      { icon: "search", title: "Check what’s available", description: "Look for prices, order sizes and production capacity where the producer has shared them." },
      { icon: "chat", title: "Ask about an order", description: "Ask the producer about price, quantity or delivery for one product or several items from their showroom." },
    ],
  },
  {
    id: "businesses", label: "For producers", title: "Give buyers one place to find you",
    description: "Create a showroom for your farm, workshop, factory or shop. Add your story, products and contact details.",
    action: SHOWROOM_PRODUCER_ACTION,
    benefits: [
      { icon: "shop", title: "Share one showroom link", description: "Send buyers your link on WhatsApp, by email or wherever you already talk to them." },
      { icon: "search", title: "Choose what to publish", description: "Share the prices, availability, quantities and production capacity you want buyers to see." },
      { icon: "chat", title: "Follow up with buyers", description: "Read new inquiries in your AfricMade inbox. Use the buyer’s contact details to follow up." },
    ],
  },
] as const;
