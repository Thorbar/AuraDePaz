import { Injectable, ViewChild,  } from '@angular/core';
import { CartService } from './cart.service';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { stripeVariable } from '../../environments/stripeVariable';
import { EmailService } from './email.service';
import { AlertComponent } from '../alert/alert.component';
import { TranslateService } from '@ngx-translate/core';



@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private stripe!: Stripe | null;
  private stripePublicKey = stripeVariable.stripePublicKey;
  @ViewChild(AlertComponent) alertComponent!: AlertComponent;

  constructor(private emailService: EmailService,
    private cartService: CartService,
    private translate: TranslateService
  ) {
    this.initStripe();
  }

  async initStripe() {
    this.stripe = await loadStripe(this.stripePublicKey);
  }
  async createCheckoutSession(): Promise<{ sessionId: string | null, error?: string }> {
    const userData = JSON.parse(sessionStorage.getItem('userData') || '{}');

    const data = { country: userData.country };

    try {
      const response = await fetch('http://localhost:3000/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: this.cartService.totalWithShipping.toFixed(2),
          data
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        return { sessionId: null, error: error.error || 'Error en el servidor de pago' };
      }

      const session = await response.json();
      return { sessionId: session?.id || null };
    } catch (error) {
      console.error('Error creando la sesión de pago:', error);
      return { sessionId: null, error: 'No se pudo conectar con el servidor de pago.' };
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
        const emailError = this.translate.instant('EMAIL_ERROR');
        console.log('error pago ', error);
        this.alertComponent.showAlerts(emailError, 'warning');
        setTimeout(() => this.alertComponent.cancel(), 2500);
      });
      //Enviamos email al cliente
      this.emailService
      .sendEmailtoUser(parseFloat(amount))
      .then(() => {
        const emailUser = this.translate.instant('EMAIL_USER');
        console.log('error pago ', emailUser);
        this.alertComponent.showAlerts(emailUser, 'warning');
        setTimeout(() => this.alertComponent.cancel(), 2500);

      })
      .catch((error) => {
        console.error('Error enviando correo:', error);
        const emailError = this.translate.instant('EMAIL_ERROR');
        console.log('error pago ', emailError);
        this.alertComponent.showAlerts(emailError, 'warning');
        setTimeout(() => this.alertComponent.cancel(), 2500);
      });

  }
}
