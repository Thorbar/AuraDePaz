import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { CartService } from '../services/cart.service'; // Importar el servicio
import { CandleService } from '../services/candle.service'; // Importar el servicio de velas

// candle.ts (en la carpeta de velas o servicios)
export interface Candle {
  name: string;
  price: number;
  slug: string;
  image: string;
  description: string;
  weight: number;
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
  isHovered: boolean = false; // Variable para controlar el hover
  agregarVelaSeleccionada: boolean = false;

  constructor(
    private router: Router,
    private cartService: CartService,
    private candleService: CandleService
  ) { 
    
  }
  ngOnInit(): void {
    this.candles = this.candleService.getCandles(); // Obtener las velas desde el servicio
    console.log(this.candles);
  }
  // Método para agregar al carrito
  addToCart(candle: Candle) {
    this.cartService.addToCart(candle);
  }
  
  goToVelaDetail(candle: Candle) {
    //console.log(`/velas-dulces/${candle.S}`);
    this.router.navigate([`/velas-dulces/${candle.slug}`]);
  }
  

  // Métodos para controlar el hover sobre la imagen
  onMouseEnter() {
    this.isHovered = true;
  }

  onMouseLeave() {
    this.isHovered = false;
  }

  goToHome() {
    this.fadeClass = 'fade-out'; // Activa fade-out
    setTimeout(() => {
      this.router.navigate(['/']); // Cambia de pantalla después de la animación
    }, 1000);
  }
}
