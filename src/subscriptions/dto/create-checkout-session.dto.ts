import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString } from 'class-validator';

const PLAN_IDS = ['basic', 'standard', 'premium'] as const;
export type AllowedPlanId = (typeof PLAN_IDS)[number];

export class CreateCheckoutSessionDto {
  @ApiProperty({ enum: PLAN_IDS })
  @IsString()
  @IsIn(PLAN_IDS)
  planId: AllowedPlanId;
}
