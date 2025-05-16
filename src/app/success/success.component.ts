// success.component.ts
import { Component, ViewChild, OnInit, AfterViewInit  } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CartService } from '../services/cart.service'; // Importa el servicio del carrito
import { PaymentService } from '../services/payment.service'; // Ahora usamos el servicio
import { TranslateService } from '@ngx-translate/core';
import { AlertComponent } from '../alert/alert.component';



@Component({
  selector: 'app-success',
  templateUrl: './success.component.html',
  standalone: false,
  styleUrls: ['./success.component.css']
})
export class SuccessComponent implements OnInit, AfterViewInit {
    @ViewChild(AlertComponent) alertComponent!: AlertComponent;
  
  sessionId: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private paymentService: PaymentService, // Servicio de pago
    private cartService: CartService, // Servicio del carrito
    private translate: TranslateService,
  ) {}

  ngOnInit(): void {

      // Obtener datos del comprador
      const userData = JSON.parse(sessionStorage.getItem('userData') || '{}');
      const payerName = userData.name || 'Cliente';

      // Enviar email de confirmación
      this.paymentService.sendEmail(payerName);

      // Vaciar carrito
      this.cartService.clearCart();

      // Redirigir después de unos segundos
      setTimeout(() => {
        this.router.navigate(['/']);
      }, 3000);      
  }
    ngAfterViewInit(): void {
      const successMsg = this.translate.instant('COMPRA_REALIZADA');
      this.alertComponent.showAlerts(successMsg, 'info');      
  }
}

