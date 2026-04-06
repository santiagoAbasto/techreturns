import {
  Controller,
  Post,
  Req,
  Res,
  HttpCode,
} from '@nestjs/common';
import { Request, Response } from 'express';
import Stripe from 'stripe';
import { OrdersService } from '../orders/orders.service';

@Controller('webhooks')
export class WebhooksController {
  private stripe: Stripe;

  constructor(private readonly ordersService: OrdersService) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('STRIPE_SECRET_KEY is not defined');
    }
    if (!process.env.STRIPE_WEBHOOK_SECRET) {
      throw new Error('STRIPE_WEBHOOK_SECRET is not defined');
    }

    // ✅ NO forzar apiVersion (evita error TS)
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }

  /* =====================================================
   * STRIPE WEBHOOK (CHECKOUT SESSION)
   * ===================================================== */
  @Post('stripe')
  @HttpCode(200)
  async handleStripeWebhook(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const signature = req.headers['stripe-signature'];

    if (!signature) {
      console.error('❌ Missing stripe-signature header');
      return res.status(400).send('Missing Stripe signature');
    }

    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(
        req.body, // ⚠️ RAW BODY (bodyParser desactivado)
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!,
      );
    } catch (err: any) {
      console.error('❌ Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    console.log(`📩 Stripe event recibido: ${event.type}`);

    try {
      switch (event.type) {

        /* =========================
           CHECKOUT COMPLETADO
        ========================= */
        case 'checkout.session.completed': {
          const session = event.data.object as Stripe.Checkout.Session;

          const orderId = session.metadata?.orderId;
          if (!orderId) {
            console.error('❌ orderId no encontrado en metadata');
            break;
          }

          const total =
            typeof session.amount_total === 'number'
              ? session.amount_total / 100
              : 0;

          const tax =
            typeof session.total_details?.amount_tax === 'number'
              ? session.total_details.amount_tax / 100
              : 0;

          const shipping =
            typeof session.total_details?.amount_shipping === 'number'
              ? session.total_details.amount_shipping / 100
              : 0;

          const currency = session.currency?.toUpperCase() ?? 'USD';

          const customerDetails = session.customer_details;

          const shippingAddress = customerDetails?.address
            ? {
              fullName: customerDetails.name,
              phone: customerDetails.phone,
              street: customerDetails.address.line1,
              extra: customerDetails.address.line2,
              city: customerDetails.address.city,
              state: customerDetails.address.state,
              zip: customerDetails.address.postal_code,
              country: customerDetails.address.country,
            }
            : null;

          await this.ordersService.markPaidFromStripeCheckout(
            orderId,
            session.id,
            {
              total,
              tax,
              shipping,
              currency,
              shippingAddress,
            },
          );

          break;
        }


        /* =========================
           EVENTOS IGNORADOS
        ========================= */
        default:
          console.log(`ℹ️ Evento ignorado: ${event.type}`);
      }
    } catch (error) {
      console.error('❌ Error procesando webhook:', error);
      return res.status(500).send('Webhook processing error');
    }

    return res.json({ received: true });
  }
}
