import { Controller, Headers, Post, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { RawBodyRequest } from '@nestjs/common';
import { Request } from 'express';
import { StripeService } from '../stripe/stripe.service';
import { SubscriptionsService } from './subscriptions.service';

@ApiTags('webhook')
@Controller('webhook')
export class WebhookController {
  constructor(private readonly stripeService: StripeService, private readonly subscriptionsService: SubscriptionsService) {}

  @Post()
  async handleWebhook(@Req() req: RawBodyRequest<Request>, @Headers('stripe-signature') signature: string) {
    const rawBody = (req as any).rawBody ?? req.body;
    const event = this.stripeService.constructEvent(rawBody, signature);

    switch (event.type) {
      case 'checkout.session.completed':
        await this.subscriptionsService.handleCheckoutSessionCompleted(event.data.object);
        break;
      case 'invoice.payment_succeeded':
        await this.subscriptionsService.handleInvoicePaymentSucceeded(event.data.object);
        break;
      default:
        break;
    }

    return { received: true };
  }
}
