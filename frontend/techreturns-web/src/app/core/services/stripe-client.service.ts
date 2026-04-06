import { Injectable } from '@angular/core';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class StripeClientService {
  private stripePromise: Promise<Stripe | null>;

  constructor() {
    if (!environment.stripePublicKey) {
      console.warn(
        'Stripe public key is not configured. Client-side Stripe helpers are disabled.',
      );
      this.stripePromise = Promise.resolve(null);
      return;
    }

    this.stripePromise = loadStripe(environment.stripePublicKey);
  }

  getStripe(): Promise<Stripe | null> {
    return this.stripePromise;
  }
}
