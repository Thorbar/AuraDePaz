import { Injectable } from '@angular/core';
import { CartService } from './cart.service';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { stripeVariable } from '../../environments/stripeVariable';
import { EmailService } from './email.service';
import { AlertService } from './alert.service';
import { TranslateService } from '@ngx-translate/core';



@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private stripe!: Stripe | null;
  private stripePublicKey = stripeVariable.stripePublicKey;

  constructor(private emailService: EmailService,
    private cartService: CartService,
    private alertService: AlertService,
    private translateService: TranslateService
  ) {
    this.initStripe();
  }

  async initStripe() {
    this.stripe = await loadStripe(this.stripePublicKey);
  }

  async createCheckoutSession(): Promise<string | null> {
    try {
      const response = await fetch('http://localhost:3000/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: this.cartService.totalWithShipping.toFixed(2),
        }),
      });

      const session = await response.json();
      return session?.id || null;
    } catch (error) {
      console.error('Error creando la sesión de pago:', error);
      return null;
    }
  }

  async redirectToCheckout(sessionId: string) {
    alert('cargando pantalla de pago');
    if (this.stripe) {
      await this.stripe.redirectToCheckout({ sessionId });
    }
  }
}
