import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SubscriptionsService } from './subscriptions.service';
import { Subscription, SubscriptionSchema } from './schemas/subscription.schema';
import { StripeModule } from '../stripe/stripe.module';
import { PlansModule } from '../plans/plans.module';
import { CheckoutController, SubscriptionsController, AdminSubscriptionsController, SubscriptionSuccessController } from './subscriptions.controller';
import { WebhookController } from './webhook.controller';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Subscription.name, schema: SubscriptionSchema }]),
    StripeModule,
    PlansModule,
    UsersModule
  ],
  controllers: [CheckoutController, SubscriptionsController, AdminSubscriptionsController, SubscriptionSuccessController, WebhookController],
  providers: [SubscriptionsService],
  exports: [SubscriptionsService]
})
export class SubscriptionsModule {}
