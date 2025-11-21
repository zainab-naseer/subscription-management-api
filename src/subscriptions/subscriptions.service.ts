import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { StripeService } from '../stripe/stripe.service';
import { PlansService } from '../plans/plans.service';
import { Subscription, SubscriptionDocument, SubscriptionStatus } from './schemas/subscription.schema';
import { User } from '../users/schemas/user.schema';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectModel(Subscription.name) private readonly subscriptionModel: Model<SubscriptionDocument>,
    private readonly stripeService: StripeService,
    private readonly plansService: PlansService,
    private readonly configService: ConfigService
  ) {}

  async createCheckoutSession(user: User & { _id: Types.ObjectId }, planId: string) {
    const plan = this.plansService.findById(planId);
    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    const successUrl = this.configService.get<string>(
      'STRIPE_SUCCESS_URL',
      'http://localhost:5173/subscription/success'
    );
    const cancelUrl = this.configService.get<string>('STRIPE_CANCEL_URL', 'http://localhost:5173/cancel');

    return this.stripeService.createCheckoutSession({
      mode: 'subscription',
      payment_method_types: ['card'],
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      line_items: [
        {
          price: plan.stripePriceId,
          quantity: 1
        }
      ],
      customer_email: user.email,
      metadata: {
        userId: user._id.toString(),
        planId: plan.planId
      },
      subscription_data: {
        metadata: {
          userId: user._id.toString(),
          planId: plan.planId
        }
      }
    });
  }

  getUserSubscription(userId: string) {
    return this.subscriptionModel.findOne({ userId }).lean().exec();
  }

  async cancelSubscription(userId: string) {
    const subscription = await this.subscriptionModel
      .findOne({ userId, status: { $in: ['active', 'incomplete', 'past_due'] } })
      .exec();

    if (!subscription || !subscription.stripeSubscriptionId) {
      throw new NotFoundException('No active subscription to cancel');
    }

    await this.stripeService.cancelSubscription(subscription.stripeSubscriptionId);

    subscription.status = 'cancelled';
    await subscription.save();
    return subscription;
  }

  handleCheckoutSessionCompleted(session: any) {
    const userId = session.metadata?.userId;
    const planId = session.metadata?.planId;

    if (!userId || !planId) {
      return null;
    }

    return this.subscriptionModel.findOneAndUpdate(
      { userId },
      {
        planId,
        status: this.mapStripeStatus(session.status as string),
        stripeSubscriptionId: session.subscription,
        stripeCustomerId: session.customer,
        checkoutSessionId: session.id
      },
      { upsert: true, new: true }
    );
  }

  handleInvoicePaymentSucceeded(invoice: any) {
    const userId = invoice.metadata?.userId;
    const planId = invoice.metadata?.planId;
    if (!userId) {
      return null;
    }

    return this.subscriptionModel.findOneAndUpdate(
      { userId },
      {
        status: 'active',
        planId: planId ?? undefined,
        stripeSubscriptionId: invoice.subscription,
        stripeCustomerId: invoice.customer,
        currentPeriodEnd: invoice.lines?.data?.[0]?.period?.end ? new Date(invoice.lines.data[0].period.end * 1000) : undefined
      },
      { new: true }
    );
  }

  findAll() {
    return this.subscriptionModel.find().lean().exec();
  }

  private mapStripeStatus(status: string): SubscriptionStatus {
    switch (status) {
      case 'complete':
      case 'paid':
      case 'active':
        return 'active';
      case 'open':
      case 'incomplete':
        return 'incomplete';
      case 'past_due':
        return 'past_due';
      default:
        return 'cancelled';
    }
  }
}
