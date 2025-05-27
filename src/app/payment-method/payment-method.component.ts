import { AfterViewInit, Component, OnInit, ViewChild  } from '@angular/core';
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
export class PaymentMethodComponent implements AfterViewInit  {
  fadeClass = 'fade-in';
  loading = false; // nuevo flag
  authorized = false; //boleana para detectar mi email
  readyToRender = false; // 👈 evita el parpadeo

@ViewChild(AlertComponent) alertComponent!: AlertComponent;

  constructor(
    private router: Router,
    private translate: TranslateService,
    private paymentService: PaymentService // Inyectamos el servicio de pago
  ) {}

  async ngAfterViewInit() {
    this.checkAuthorization();
  }

  checkAuthorization() {
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    const userEmail = userData?.email;
    const miEmail = 'davidribe86@gmail.com';
  if (userEmail === miEmail) {
    this.authorized = true;
    alert('✅ Email autorizado para realizar pagos');
  } else {
    const alertmensaje = this.translate.instant('WRONG_EMAIL');
    this.alertComponent.showAlerts(alertmensaje, 'warning');
    this.fadeClass = 'fade-out';    
    setTimeout(() => {
      this.alertComponent.cancel(),
      this.router.navigate(['/shopping-cart']); // Cambia de pantalla después de la animación
    }, 1000);  
  }
}

async handleCheckout() {
  this.loading = true;
  const startTime = Date.now();

  const { sessionId, error } = await this.paymentService.createCheckoutSession();
  const elapsed = Date.now() - startTime;
  const waitTime = Math.max(0, 5000 - elapsed);

  setTimeout(() => {
    this.loading = false;

    if (error) {
      const mensaje = this.translate.instant('ERRORPAGO');
      this.alertComponent.showAlerts(mensaje, 'warning');
      setTimeout(() => this.alertComponent.cancel(), 3500);
      return;
    }

    if (sessionId) {
      this.paymentService.redirectToCheckout(sessionId);
    }
  }, waitTime);
}

  goToHome() {
    this.fadeClass = 'fade-out'; // Activa fade-out
    setTimeout(() => {
      this.router.navigate(['/']); // Cambia de pantalla después de la animación
    }, 1000);
  }
}
