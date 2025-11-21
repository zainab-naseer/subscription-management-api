import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { SubscriptionsService } from './subscriptions.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CreateCheckoutSessionDto } from './dto/create-checkout-session.dto';
import { UsersService } from '../users/users.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { NotFoundException } from '@nestjs/common';

@ApiTags('subscriptions')
@Controller()
export class CheckoutController {
  constructor(private readonly subscriptionsService: SubscriptionsService, private readonly usersService: UsersService) {}

  @Post('checkout')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  createCheckoutSession(@Req() req: Request, @Body() dto: CreateCheckoutSessionDto) {
    return this.createSession(req, dto.planId);
  }

  private async createSession(req: Request, planId: string) {
    const user = await this.usersService.findById((req.user as any).userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.subscriptionsService.createCheckoutSession(user as any, planId);
  }
}

@ApiTags('subscriptions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('subscription')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get()
  @ApiOkResponse({ description: 'Get the current subscription for the authenticated user' })
  getSubscription(@Req() req: Request) {
    return this.subscriptionsService.getUserSubscription((req.user as any).userId);
  }

  @Post('cancel')
  @HttpCode(200)
  cancel(@Req() req: Request) {
    return this.subscriptionsService.cancelSubscription((req.user as any).userId);
  }
}

@ApiTags('subscriptions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('admin/subscriptions')
export class AdminSubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get()
  @Roles('admin')
  listAll() {
    return this.subscriptionsService.findAll();
  }
}


@ApiTags('subscriptions')
@Controller('subscription/success')
export class SubscriptionSuccessController {
  @Get()
  @ApiOkResponse({ description: 'Public endpoint hit after successful checkout' })
  message() {
    return { status: 'success', message: 'Subscription created successfully.' };
  }
}
