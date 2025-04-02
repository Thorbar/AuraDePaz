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
    if (this.stripe) {
      await this.stripe.redirectToCheckout({ sessionId });
    }
  }

  sendEmail(payerName: string) {
    console.log(
      'Datos guardados en localStorage:',
      JSON.parse(sessionStorage.getItem('userData') || '{}')
    );

    const amount = this.cartService.totalWithShipping.toFixed(2);
    //Enviamos datos del cliente por email
    this.emailService
      .sendUserEmail(parseFloat(amount))
      .then(() => {
        console.log('Correo de confirmación enviado con éxito.');
      })
      .catch((error) => {
        console.error('Error enviando correo:', error);
        const emailError = this.translateService.instant('EMAIL_ERROR');
        this.alertService.showAlert(emailError, 'error');
      });
      //Enviamos email al cliente
      this.emailService
      .sendEmailtoUser(parseFloat(amount))
      .then(() => {
        const emailUser = this.translateService.instant('EMAIL_USER');
        this.alertService.showAlert(emailUser, 'info');
      })
      .catch((error) => {
        console.error('Error enviando correo:', error);
        const emailError = this.translateService.instant('EMAIL_ERROR');
        this.alertService.showAlert(emailError, 'error');      });
  }
}
