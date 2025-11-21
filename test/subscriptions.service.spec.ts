import { SubscriptionsService } from '../src/subscriptions/subscriptions.service';
import { StripeService } from '../src/stripe/stripe.service';
import { PlansService } from '../src/plans/plans.service';
import { ConfigService } from '@nestjs/config';

const mockModel = () => ({
  findOne: jest.fn().mockReturnThis(),
  find: jest.fn().mockReturnThis(),
  findOneAndUpdate: jest.fn(),
  exec: jest.fn(),
  lean: jest.fn().mockReturnThis()
});

describe('SubscriptionsService', () => {
  let service: SubscriptionsService;
  let stripeService: jest.Mocked<StripeService>;
  let plansService: jest.Mocked<PlansService>;
  let subscriptionModel: ReturnType<typeof mockModel>;

  beforeEach(() => {
    stripeService = {
      createCheckoutSession: jest.fn(),
      cancelSubscription: jest.fn(),
      constructEvent: jest.fn()
    } as any;
    plansService = { findAll: jest.fn(), findById: jest.fn() } as any;
    subscriptionModel = mockModel();
    subscriptionModel.findOneAndUpdate.mockResolvedValue({ userId: '1' });

    service = new SubscriptionsService(
      subscriptionModel as any,
      stripeService,
      plansService,
      { get: jest.fn().mockReturnValue('http://localhost') } as any as ConfigService
    );
  });

  it('creates a checkout session', async () => {
    plansService.findById.mockReturnValue({ planId: 'basic', stripePriceId: 'price_basic', name: 'Basic', price: 1000 });
    stripeService.createCheckoutSession.mockResolvedValue({ id: 'cs_123' } as any);

    const session = await service.createCheckoutSession({ _id: { toString: () => '1' }, email: 'user@test.com' } as any, 'basic');

    expect(session.id).toEqual('cs_123');
    expect(stripeService.createCheckoutSession).toHaveBeenCalled();
  });

  it('throws if plan is missing when creating checkout session', async () => {
    plansService.findById.mockReturnValue(undefined);

    await expect(
      service.createCheckoutSession({ _id: { toString: () => '1' }, email: 'user@test.com' } as any, 'missing')
    ).rejects.toThrow('Plan not found');
  });

  it('handles checkout.session.completed', async () => {
    await service.handleCheckoutSessionCompleted({
      id: 'cs_123',
      metadata: { userId: '1', planId: 'basic' },
      status: 'complete',
      subscription: 'sub_123',
      customer: 'cus_123'
    });

    expect(subscriptionModel.findOneAndUpdate).toHaveBeenCalled();
  });

  it('handles invoice.payment_succeeded', async () => {
    await service.handleInvoicePaymentSucceeded({
      metadata: { userId: '1', planId: 'basic' },
      subscription: 'sub_123',
      customer: 'cus_123',
      lines: { data: [{ period: { end: 1700000000 } }] }
    });

    expect(subscriptionModel.findOneAndUpdate).toHaveBeenCalledWith(
      { userId: '1' },
      expect.objectContaining({ status: 'active', planId: 'basic' }),
      { new: true }
    );
  });

  it('cancels subscription when active', async () => {
    subscriptionModel.findOne.mockReturnThis();
    subscriptionModel.exec.mockResolvedValue({
      userId: '1',
      status: 'active',
      stripeSubscriptionId: 'sub_123',
      save: jest.fn().mockResolvedValue(true)
    });

    await service.cancelSubscription('1');

    expect(stripeService.cancelSubscription).toHaveBeenCalledWith('sub_123');
  });

  it('throws when cancelling non-existent subscription', async () => {
    subscriptionModel.findOne.mockReturnThis();
    subscriptionModel.exec.mockResolvedValue(null);

    await expect(service.cancelSubscription('1')).rejects.toThrow('No active subscription to cancel');
  });

  it('returns user subscription', async () => {
    subscriptionModel.findOne.mockReturnThis();
    subscriptionModel.lean.mockReturnThis();
    subscriptionModel.exec.mockResolvedValue({ userId: '1', planId: 'basic' });

    const subscription = await service.getUserSubscription('1');
    expect(subscription?.planId).toEqual('basic');
  });
});
