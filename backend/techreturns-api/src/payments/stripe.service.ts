import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  public stripe: Stripe;

  constructor() {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('STRIPE_SECRET_KEY is not defined');
    }

    // ✅ Stripe recomienda NO forzar apiVersion
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
}
