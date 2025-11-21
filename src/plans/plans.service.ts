import { Injectable } from '@nestjs/common';
import { PLANS, Plan } from './plans.constants';

@Injectable()
export class PlansService {
  findAll(): Plan[] {
    return PLANS;
  }

  findById(planId: string): Plan | undefined {
    return PLANS.find((plan) => plan.planId === planId);
  }
}
