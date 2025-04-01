import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { CartService } from '../services/cart.service'; // Importar el servicio

declare let paypal: any;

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
    private translate: TranslateService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    if (document.getElementById('paypal-button-container')) {
      paypal
        .Buttons({
          createOrder: (data: any, actions: any) => {
            return actions.order.create({
              purchase_units: [
                {
                  amount: {
                    //  value: this.cartService.totalWithShipping.toFixed(2), // Usa el total dinámico
                    value: 0.01,
                  },
                },
              ],
            });
          },
          onApprove: (data: any, actions: any) => {
            return actions.order.capture().then((details: any) => {
                          // Después de que el pago sea aprobado, se envía el correo
          //  this.sendEmail(details.payer.name.given_name, details.id);
              alert(
                'Pago realizado con éxito: ' + details.payer.name.given_name
              );
            });
          },
        })
        .render('#paypal-button-container');
    } else {
      console.error('El contenedor de PayPal no está disponible en el DOM.');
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
