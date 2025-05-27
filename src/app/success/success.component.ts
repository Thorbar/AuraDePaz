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
    fadeClass = 'fade-in';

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
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      const payerName = userData.name || 'Cliente';

      // Enviar email de confirmación
      this.paymentService.sendEmail(payerName);


      // Redirigir después de unos segundos
      setTimeout(() => {
            this.fadeClass = 'fade-out'; // Activa fade-out
        this.router.navigate(['/']);
      }, 3000);      
  }/*
    ngAfterViewInit(): void {
      const successMsg = this.translate.instant('COMPRA_REALIZADA');
      this.alertComponent.showAlerts(successMsg, 'info');      
    
      this.paymentService.guardarHistorialDeCompra(); // 👈 Llama al servicio
      // Vaciar carrito
      this.cartService.clearCart();
  }*/
 // En success.component.ts
  ngAfterViewInit() {
    const sessionId = this.route.snapshot.queryParamMap.get('session_id');
    console.log('sessionId', sessionId);
    if (sessionId) {
      this.paymentService.verifyPaymentStatus(sessionId).then(status => {
        console.log('status', status);
        if (status === 'paid') {
          const successMsg = this.translate.instant('COMPRA_REALIZADA');
          this.alertComponent.showAlerts(successMsg, 'info');      

          this.paymentService.guardarHistorialDeCompra(); // 👈 Llama al servicio
          // Vaciar carrito
          this.cartService.clearCart();
        } else {
          this.alertComponent.showAlerts("El pago no se completó correctamente.", "warning");
          this.router.navigate(['/cart']);
        }
      });
    }
    else{
      alert('no se ha identificado si se ha realizado el pago');
    }
  } 
}


