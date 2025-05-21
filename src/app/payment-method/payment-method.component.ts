import { Component, OnInit, ViewChild  } from '@angular/core';
import { Router } from '@angular/router';
import { PaymentService } from '../services/payment.service'; // Importamos el servicio de pago
import { AlertComponent } from '../alert/alert.component';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-payment-method',
  templateUrl: './payment-method.component.html',
  standalone: false,
  styleUrls: ['./payment-method.component.css'],
})
export class PaymentMethodComponent {
  fadeClass = 'fade-in';

@ViewChild(AlertComponent) alertComponent!: AlertComponent;

  constructor(
    private router: Router,
    private translate: TranslateService,
    private paymentService: PaymentService // Inyectamos el servicio de pago
  ) {}

  async ngOnInit() {
    this.setupStripeCheckout();

  }

  setupStripeCheckout() {
    const checkoutButton = document.getElementById('checkout-button');

    if (checkoutButton) {
      checkoutButton.addEventListener('click', async () => {
      const { sessionId, error } = await this.paymentService.createCheckoutSession();
      if (error) {
        const mensaje = this.translate.instant('ERRORPAGO');// + ': ' + error;
        this.alertComponent.showAlerts(mensaje, 'warning');
        setTimeout(() => this.alertComponent.cancel(), 3500);
        return;
      }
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
