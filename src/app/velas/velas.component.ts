import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { CartService } from '../services/cart.service'; // Importar el servicio
import { CandleService } from '../services/candle.service'; // Importar el servicio de velas

// candle.ts (en la carpeta de velas o servicios)
export interface Candle {
  name: string;
  price: number;
  image: string;
  description: string;
}

@Component({
  selector: 'app-velas',
  templateUrl: './velas.component.html',
  styleUrls: ['./velas.component.css'],
  standalone: false,
})
export class VelasComponent {
  fadeClass = 'fade-in';
  carroIcon: string = 'assets/carroCompra.jpg';
  candles: Candle[] = []; // Tipamos candles como un array de Candle

  constructor(
    private router: Router,
    private cartService: CartService,
    private candleService: CandleService
  ) {
    // Detecta cuando se navega a esta página y activa la animación de entrada
    /*
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd && event.url === '/velas') {
        this.fadeClass = 'fade-in';
      }
    });
    */
  }
  ngOnInit(): void {
    this.candles = this.candleService.getCandles(); // Obtener las velas desde el servicio
  }
  // Método para agregar al carrito
  addToCart(candle: { name: string; price: number; image: string }) {
    this.cartService.addToCart(candle); // Pasamos el objeto candle completo
  }

  goToVelaDetail(candle: { name: string; price: number; image: string }) {
    this.router.navigate([`/velas/${candle.name}`]); // Redirige a la página de detalles de la vela usando el nombre de la vela
  }
  // Método para redirigir al formulario
  goToCreateCandle() {
    this.router.navigate(['/create-candle']);
  }
  goToHome() {
    this.fadeClass = 'fade-out'; // Activa fade-out
    setTimeout(() => {
      this.router.navigate(['/']); // Cambia de pantalla después de la animación
    }, 1000);
  }
}
