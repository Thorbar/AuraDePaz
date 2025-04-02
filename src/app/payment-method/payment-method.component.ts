import { Component, OnInit  } from '@angular/core';
import { Router } from '@angular/router';
import { PaymentService } from '../services/payment.service'; // Importamos el servicio de pago


@Component({
  selector: 'app-payment-method',
  templateUrl: './payment-method.component.html',
  standalone: false,
  styleUrls: ['./payment-method.component.css'],
})
export class PaymentMethodComponent {
  fadeClass = 'fade-in';


  constructor(
    private router: Router,
    private paymentService: PaymentService // Inyectamos el servicio de pago
  ) {}

  async ngOnInit() {
    this.setupStripeCheckout();

  }

  setupStripeCheckout() {
    const checkoutButton = document.getElementById('checkout-button');
    if (checkoutButton) {
      checkoutButton.addEventListener('click', async () => {
        const sessionId = await this.paymentService.createCheckoutSession();
        if (sessionId) {
          this.paymentService.redirectToCheckout(sessionId);
        }
      });
    }
  }

  goToHome() {
    this.fadeClass = 'fade-out'; // Activa fade-out
    setTimeout(() => {
      this.router.navigate(['/']); // Cambia de pantalla después de la animación
    }, 1000);
  }
}
