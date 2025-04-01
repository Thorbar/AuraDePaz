import { Component, OnInit  } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { CartService } from '../services/cart.service'; // Importar el servicio
import { loadStripe, Stripe } from '@stripe/stripe-js';


@Component({
  selector: 'app-payment-method',
  templateUrl: './payment-method.component.html',
  standalone: false,
  styleUrls: ['./payment-method.component.css'],
})
export class PaymentMethodComponent {
  fadeClass = 'fade-in';
  private stripe!: Stripe | null;
  private stripePublicKey = 'pk_test_51R96e8RZctAm0KVXBczknY3HomXdca1Jgvho8RVN0Zsbr3q9Rh4rDsCJbK06d10UH8L6bLMcDwlxHuPFYEjwx2Fm00x4S9s98e'; // 🔹 Reemplaza con tu clave pública de Stripe


  constructor(
    private router: Router,
    private translate: TranslateService,
    private cartService: CartService
  ) {}

  async ngOnInit() {
    this.stripe = await loadStripe(this.stripePublicKey);
    this.setupStripeCheckout();
  }

  setupStripeCheckout() {
    alert('hemos entrado');
    const checkoutButton = document.getElementById('checkout-button');
    if (checkoutButton) {
      checkoutButton.addEventListener('click', async () => {
        const session = await this.createCheckoutSession();
        if (session && this.stripe) {
          this.stripe.redirectToCheckout({ sessionId: session.id });
        }
      });
    }
  }

  async createCheckoutSession() {
    try {
      //const response = await fetch('https://tu-backend.render.com/create-checkout-session', {
        const response = await fetch('http://localhost:3000/create-checkout-session', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: this.cartService.totalWithShipping.toFixed(2), // Monto total
        }),
      });
      return await response.json();
    } catch (error) {
      console.error('Error creando sesión de pago:', error);
      return null;
    }
  }


  sendEmail(payerName: string, orderId: string) {
    console.log(
      'Datos guardados en localStorage:',
      JSON.parse(sessionStorage.getItem('userData')!)
    );

    const amount = this.cartService.totalWithShipping.toFixed(2);

    this.cartService
      .sendUserEmail(parseFloat(amount))
      .then(() => {
        alert('Correo de confirmación enviado con éxito.');
      })
      .catch((error) => {
        console.error('Error enviando correo:', error);
        alert('Hubo un problema enviando el correo.');
      });
  }

  goToHome() {
    this.fadeClass = 'fade-out'; // Activa fade-out
    setTimeout(() => {
      this.router.navigate(['/']); // Cambia de pantalla después de la animación
    }, 1000);
  }
}
