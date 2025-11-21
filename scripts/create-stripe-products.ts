import Stripe from 'stripe';
import * as dotenv from 'dotenv';

dotenv.config();

const stripeKey = process.env.STRIPE_API_KEY;

if (!stripeKey) {
  throw new Error('Missing STRIPE_API_KEY in environment');
}

const stripe = new Stripe(stripeKey, { apiVersion: '2024-06-20' });

const plans = [
  { planId: 'basic', name: 'Basic', amount: 1000 },
  { planId: 'standard', name: 'Standard', amount: 2500 },
  { planId: 'premium', name: 'Premium', amount: 5000 }
];

async function createProducts() {
  for (const plan of plans) {
    console.log(`\nCreating product for ${plan.name}...`);

    const product = await stripe.products.create({
      name: plan.name,
      metadata: { planId: plan.planId }
    });

    const price = await stripe.prices.create({
      unit_amount: plan.amount,
      currency: 'usd',
      recurring: { interval: 'month' },
      product: product.id
    });

    console.log(`Product: ${product.id}`);
    console.log(`Price:   ${price.id}`);
  }

  console.log('\nDone. Copy the price IDs into src/plans/plans.constants.ts');
}

createProducts().catch((err) => {
  console.error('Failed to create products/prices', err);
  process.exit(1);
});
