import { Component, OnInit, ViewChild, DestroyRef, inject } from '@angular/core';
import { CartService, CartItem } from '../services/cart.service'; // Importar el servicio
import { Router } from '@angular/router';
import { AlertComponent } from '../alert/alert.component';
import { AuthService } from '../services/auth.service'; // Importa el servicio
import { TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { take, merge, map } from 'rxjs';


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

  private destroyRef = inject(DestroyRef);
  @ViewChild(AlertComponent) alertComponent!: AlertComponent;

  constructor(
    private router: Router,
    private cartService: CartService,
    private translate: TranslateService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.cartService.cartItems$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((items) => {
      this.cartItems = items;
    });
  }


  // Calculamos el total del carrito más el envío (5€)
  get totalWithShipping(): number {
    return this.cartService.totalWithShipping;
  }

  toggleSelection(item: CartItem) { this.cartService.toggleSelection(item.name); }
  removeSelectedItems() { this.cartService.removeSelectedItems(); }
  incrementQuantity(item: CartItem) { this.cartService.updateQuantity(item, item.quantity + 1); }
  decrementQuantity(item: CartItem) { item.quantity > 1 ? this.cartService.updateQuantity(item, item.quantity - 1) : this.removeItem(item); }
  removeItem(item: CartItem) { this.cartService.removeItem(item); }

  goToPayment() {
    this.router.navigate(['/payment-method']);
  }

  proceedToPayment() {
  if (!this.cartItems.length) return;
  // Si no ha solicitado el pago aún, verificar login
  this.authService.isUserLogged().then((isLogged) => {
    if (isLogged) {
      this.fadeClass = 'fade-out';
      setTimeout(() => {
        this.goToPayment();
      }, 1000);
      sessionStorage.setItem('isPaymentRequested', 'true');
    } else {
      const userLogin = this.translate.instant('USER_LOGIN');
      this.alertComponent.showAlerts(userLogin, 'confirm');

      merge(
        this.alertComponent.onConfirm.pipe(map(() => true)),
        this.alertComponent.onCancel.pipe(map(() => false))
      ).pipe(take(1), takeUntilDestroyed(this.destroyRef)).subscribe(confirmed => {
        if (confirmed) {
          this.alertComponent.showAlerts(this.translate.instant('LOG_REQUEST'), 'info');
          this.fadeClass = 'fade-out';
          setTimeout(() => {
            sessionStorage.setItem('redirectAfterLogin', 'payment');
            this.router.navigate(['/login']);
          }, 1000);
        } else {
          setTimeout(() => {
            this.alertComponent.forceShow(this.translate.instant('USER_NOT_LOGGED'), 'info');
            setTimeout(() => this.router.navigate(['/shopping-form']), 5900);
          }, 1000);
        }
      });
    }
  });
}


  
  get shippingCost(): number { return this.cartService.shippingCost; }

  goToHome() {
    this.fadeClass = 'fade-out'; // Activa fade-out
    setTimeout(() => {
      this.router.navigate(['/']); // Cambia de pantalla después de la animación
    }, 1000);
  }
}
