import { Component, OnInit, ViewChild } from '@angular/core';
import { CartService, CartItem } from '../services/cart.service'; // Importar el servicio
import { Router } from '@angular/router';
import { AlertComponent } from '../alert/alert.component';
import { AuthService } from '../services/auth.service'; // Importa el servicio
import { TranslateService } from '@ngx-translate/core';
import { AlertService } from '../services/alert.service';


@Component({
  selector: 'app-cart',
  standalone: false,
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
})
export class CartComponent implements OnInit {
  fadeClass = 'fade-in';
  bin: string = '/assets/papelera.jpg';
  cartItems: CartItem[] = []; // Define explícitamente el tipo
  isCatalonia: boolean = false; // Nueva propiedad para determinar si el usuario está en Cataluña.

  @ViewChild(AlertComponent) alertComponent!: AlertComponent;

  constructor(
    private router: Router,
    private cartService: CartService,
    private translate: TranslateService,
    private authService: AuthService, // Inyecta el servicio de autenticación
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.cartService.cartItems$.subscribe((items) => {
      this.cartItems = items;
    });
  }


  // Calculamos el total del carrito más el envío (5€)
  get totalWithShipping(): number {
    return this.cartService.totalWithShipping;
  }

  toggleSelection(item: CartItem) {
    this.cartService.toggleSelection(item.name); // Llamar al método del servicio para alternar la selección
  }

  removeSelectedItems() {
    this.cartService.removeSelectedItems(); // Llamar al método del servicio para eliminar los seleccionados
    localStorage.setItem('cartItems', JSON.stringify(this.cartItems)); // Actualizar localStorage
  }

  incrementQuantity(item: CartItem) {
    this.cartService.updateQuantity(item, item.quantity + 1); // Incrementa la cantidad
    localStorage.setItem('cartItems', JSON.stringify(this.cartItems)); // Actualizar localStorage
  }

  decrementQuantity(item: CartItem) {
    if (item.quantity > 1) {
      this.cartService.updateQuantity(item, item.quantity - 1); // Decrementa la cantidad, pero no permite que sea menor a 1
    } else {
      this.removeItem(item);
    }
    this.cartService.updateCartCount(); // 🔹 Actualiza el contador del carrito
    localStorage.setItem('cartItems', JSON.stringify(this.cartItems)); // Actualizar localStorage
  }

  removeItem(itemToRemove: any) {
    const index = this.cartItems.findIndex((item) => item === itemToRemove);
    if (index !== -1) {
      this.cartItems.splice(index, 1); // 🔹 Elimina del array real
    }
    this.cartService.updateCartCount(); // 🔹 Asegura que se actualiza el contador del carrito
    localStorage.setItem('cartItems', JSON.stringify(this.cartItems)); // Actualizar localStorage
  }

  goToPayment() {
    this.router.navigate(['/payment-method']);
  }
  proceedToPayment() {
    sessionStorage.setItem('isPaymentRequested','false');
    // Mostrar las velas compradas
    let purchasedItems = '';
    let totalItems = 0;
  
    this.cartItems.forEach(item => {
      purchasedItems += `${item.name}: ${item.quantity} unidad(es)\n`;
      totalItems += item.quantity;
    });
  
    console.log('Compra realizada:');
    console.log(purchasedItems);
  
    const cartItemsFromLocalStorage: CartItem[] = JSON.parse(localStorage.getItem('cartItems') || '[]');
  
    // Mostrar los nombres de las velas y la cantidad total
    const names = cartItemsFromLocalStorage.map((item: CartItem) => `${item.name}: ${item.quantity} unidad(es)`).join(', ');
    console.log(`Total de velas compradas: ${names}, por un importe de`, this.cartService.totalWithShipping.toFixed(2), `€`);
  
    // Verifica si ya ha ido al pago o si ya completó el formulario (mediante localStorage)
    if (sessionStorage.getItem('isPaymentRequested') === 'true') {
      this.fadeClass = 'fade-out'; // Activa fade-out
      setTimeout(() => {
        this.goToPayment();
      }, 1000); 
      // Si ya se ha solicitado el pago, ir directamente al pago sin pedir login ni formulario      
    } else {
      // Miramos si el usuario ha hecho login antes de clicar
      if (this.authService.isUserLogged()) {       
        this.fadeClass = 'fade-out'; // Activa fade-out
        setTimeout(() => {
          this.goToPayment();
        }, 1000); 
        sessionStorage.setItem('isPaymentRequested', 'true');
      } else {
        // Si el usuario no está logueado, mostrar la alerta de login
        const userLogin = this.translate.instant('USER_LOGIN');
        this.alertComponent.showAlerts(userLogin, 'confirm');
          
        // Esperar la respuesta del usuario
        this.alertComponent.onConfirm.subscribe(() => {
          const userEmail = localStorage.getItem('userEmail') || 'no_email';          
          const logRequested = this.translate.instant('LOG_REQUEST');
          this.alertComponent.showAlerts(logRequested, 'info'); // Mostrar segundo mensaje          
        // Esperar un tiempo antes de mostrar el siguiente mensaje
          this.fadeClass = 'fade-out'; // Activa fade-out
          setTimeout(() => {
            sessionStorage.setItem('redirectAfterLogin', 'payment');
            this.router.navigate(['/login']);
          }, 1000);
        });
  
        // Si el usuario no quiere loguearse
        this.alertComponent.onCancel.subscribe(() => {
          const userNotLogged = this.translate.instant('USER_NOT_LOGGED');
          
          // Esperar un tiempo antes de mostrar el siguiente mensaje
          setTimeout(() => {
            this.alertComponent.forceShow(userNotLogged, 'info'); // Mostrar mensaje de no logueado
  
            // Luego de esperar 2 segundos, navegar a la página de shopping-form
            setTimeout(() => {
              this.router.navigate(['/shopping-form']);
              sessionStorage.setItem('isPaymentRequested', 'true');
            }, 5900);
          }, 1000); // Da un segundo de margen entre el primer y el segundo mensaje
        });
      }
    }
  }

  
  get shippingCost(): number {
  const totalWeight = this.cartItems.reduce(
    (total, item) => total + item.weight * item.quantity,
    0
  );
  return Math.ceil(totalWeight / 2000) * 5;
}



  goToHome() {
    this.fadeClass = 'fade-out'; // Activa fade-out
    setTimeout(() => {
      this.router.navigate(['/']); // Cambia de pantalla después de la animación
    }, 1000);
  }
}
