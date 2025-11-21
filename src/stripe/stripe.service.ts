import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private readonly stripe: Stripe;
  private readonly logger = new Logger(StripeService.name);

  constructor(private readonly configService: ConfigService) {
    this.stripe = new Stripe(this.configService.get<string>('STRIPE_API_KEY', ''), {
      apiVersion: '2024-06-20'
    });
  }

  async createCheckoutSession(params: Stripe.Checkout.SessionCreateParams): Promise<Stripe.Checkout.Session> {
    try {
      return await this.stripe.checkout.sessions.create(params);
    } catch (error) {
      this.logger.error('Failed to create checkout session', error as Error);
      throw error;
    }
  }

  async cancelSubscription(stripeSubscriptionId: string): Promise<Stripe.Subscription> {
    try {
      return await this.stripe.subscriptions.cancel(stripeSubscriptionId);
    } catch (error) {
      this.logger.error('Failed to cancel subscription', error as Error);
      throw error;
    }
  }

  constructEvent(rawBody: Buffer | string, signature: string) {
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) {
      throw new Error('Missing STRIPE_WEBHOOK_SECRET');
    }

    const payload = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody);
    return this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  }
}
