export type Plan = {
  planId: string;
  name: string;
  price: number;
  stripePriceId: string;
};

export const PLANS: Plan[] = [
  {
    planId: 'basic',
    name: 'Basic',
    price: 1000,
    stripePriceId: 'price_1SVu0BQuDWKH12ix8WC92dR0'
  },
  {
    planId: 'standard',
    name: 'Standard',
    price: 2500,
    stripePriceId: 'price_1SVu0CQuDWKH12ixkz5nhLWk'
  },
  {
    planId: 'premium',
    name: 'Premium',
    price: 5000,
    stripePriceId: 'price_1SVu0DQuDWKH12ixTobf21nL'
  }
];
