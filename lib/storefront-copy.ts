/** Platform copy only. Merchant content never goes through this vocabulary. */
export const MARKET_STOREFRONT_COPY = {
  title: "Explore digital showrooms from Africa’s producers.",
  description: "Meet the producers, see how they work, and browse what they make. Check listed availability, production capacity and supply quantities before you inquire.",
} as const;

/** Keep the phone introduction compact while the map is in use. */
export const MARKET_COMPACT_COPY = {
  title: MARKET_STOREFRONT_COPY.title,
} as const;

export const SHOWROOM_PRODUCER_ACTION = "Create your showroom";

export const ABOUT_INTRO = "AfricMade brings Africa’s producers and buyers together through digital showrooms. Discover the people behind the products and contact them directly about what they can supply.";

export const ABOUT_STOREFRONT_SECTIONS = [
  {
    id: "customers", label: "For buyers", title: "Get to know Africa’s producers",
    description: "Explore the digital showrooms of farms, workshops and factories. Learn how they make their products, then ask the producer about price, quantity or delivery.",
    action: "Explore the map",
    benefits: [
      { icon: "shop", title: "See how they produce", description: "Read the producer’s story and see photos or videos of their work when they share them." },
      { icon: "search", title: "Check what’s available", description: "Compare listed products, prices, availability and supply quantities before you inquire." },
      { icon: "chat", title: "Ask about an order", description: "Send an inquiry for one product or several items from the same seller." },
    ],
  },
  {
    id: "businesses", label: "For producers", title: "Give your business a digital showroom",
    description: "Create a showroom for your farm, workshop, factory or shop. Tell your story, show your products and production, and give buyers one place to reach you.",
    action: SHOWROOM_PRODUCER_ACTION,
    benefits: [
      { icon: "shop", title: "Show what you make", description: "Tell customers who you are, where you work and what goes into your products." },
      { icon: "search", title: "Choose what to publish", description: "Share the prices, availability, quantities and production capacity you want buyers to see." },
      { icon: "chat", title: "Talk to customers directly", description: "Answer questions in your AfricMade inbox or through the contact details on your page." },
    ],
  },
] as const;
