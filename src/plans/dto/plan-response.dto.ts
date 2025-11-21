import { ApiProperty } from '@nestjs/swagger';

export class PlanResponseDto {
  @ApiProperty()
  planId: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ description: 'Price in cents' })
  price: number;

  @ApiProperty({ description: 'Stripe price identifier' })
  stripePriceId: string;
}
