import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

export type SubscriptionStatus = 'active' | 'incomplete' | 'cancelled' | 'past_due';

@Schema({ timestamps: true })
export class Subscription {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  planId: string;

  @Prop({ required: true })
  status: SubscriptionStatus;

  @Prop()
  stripeSubscriptionId?: string;

  @Prop()
  stripeCustomerId?: string;

  @Prop()
  checkoutSessionId?: string;

  @Prop()
  currentPeriodEnd?: Date;
}

export type SubscriptionDocument = Subscription & Document;

export const SubscriptionSchema = SchemaFactory.createForClass(Subscription);
