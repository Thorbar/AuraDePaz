import { AfterViewInit, Component, OnInit, ViewChild  } from '@angular/core';
import { Router } from '@angular/router';
import { PaymentService } from '../services/payment.service'; // Importamos el servicio de pago
import { AlertComponent } from '../alert/alert.component';
import { TranslateService } from '@ngx-translate/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';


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
  userName: string | null = null;

@ViewChild(AlertComponent) alertComponent!: AlertComponent;  

  constructor(
    private router: Router,
    private translate: TranslateService,
    private paymentService: PaymentService, // Inyectamos el servicio de pago
    private afAuth: AngularFireAuth,
  ) {}

  async ngAfterViewInit() {
    this.checkAuthorization();
  }
//Check momentaneo, para evitar que otros users puedan acceder a stripe mientras se prueba
  checkAuthorization() {

    const miEmail = 'davidribe86@gmail.com';
    this.afAuth.authState.subscribe(user => {
      if (user) {
        const userDataString = localStorage.getItem('userData');
        let username = null;

        if (userDataString) {
          try {
            const userData = JSON.parse(userDataString);
            username = userData.email;
          } catch (e) {
            console.error('Error al parsear userData:', e);
          }
        }
        this.userName = username || user.email || null;
        console.log('Usuario en pago:', this.userName);
        if (this.userName === miEmail) {
            this.authorized = true;
            console.log('user', this.userName);
            //alert('✅ Email autorizado para realizar pagos');
          } else {
            console.log('user', this.userName);
            const alertmensaje = this.translate.instant('WRONG_EMAIL');
            this.alertComponent.showAlerts(alertmensaje, 'warning');
            this.fadeClass = 'fade-out';    
            setTimeout(() => {
              this.alertComponent.cancel(),
              this.router.navigate(['/shopping-cart']); // Cambia de pantalla después de la animación
            }, 1000);  
  }
      } else {
        this.userName = null;
        console.log('usuario no encontrado en pago');
      }
    });
}

async handleCheckout() {
  this.loading = true;
  const startTime = Date.now();
  
  const { sessionId, error } = await this.paymentService.createCheckoutSession();
  console.log(2, 'sessionId ', sessionId, ' error', error);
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
