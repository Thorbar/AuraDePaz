import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { CartService } from '../services/cart.service';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-create-candle',
  standalone: false,
  templateUrl: './create-candle.component.html',
  styleUrls: ['./create-candle.component.css'],
})
export class CreateCandleComponent {
  candleForm = {
    vaso: '',
    recipiente: '',
    olor: ''
  };
  

  recipientes: { value: string; label: string; price: number }[] = [];
  olores: { value: string; label: string; price: number }[] = [];

  fadeClass = 'fade-in';

  constructor(private router: Router, 
              private cartService: CartService,
              private translate: TranslateService) {}

  onVasoChange() {
    console.log('tipo vaso', this.candleForm);
    this.candleForm.recipiente = '';
    this.candleForm.olor = '';
    this.olores = [];

    if (this.candleForm.vaso === 'resina') {
      this.recipientes = [
        { value: 'Seta', label: 'SETA', price: 5 },
        { value: 'Ovalado', label: 'OVALADO', price: 10 },
      ];
    } else if (this.candleForm.vaso === 'cristal') {
      this.recipientes = [
        { value: 'de Vaso latte', label: 'VASOCRISTAL', price: 3 },
        { value: 'de Vaso redondo', label: 'TAZACRISTAL', price: 2 },
      ];
    } else {
      this.recipientes = [];
    }    
  }

  onrecipienteChange() {

    if (this.candleForm.vaso === 'resina') {
      this.olores = [
        { value: 'vainilla', label: 'VAINILLA', price: 3 },
        { value: 'floral', label: 'FLORAL', price: 3 },
        { value: 'limon', label: 'LIMON', price: 3 },
      ];
          } else if (this.candleForm.vaso === 'cristal') {
      this.olores = [
        { value: 'Chocolate', label: 'CHOCOLATE', price: 3 },
        { value: 'Fresas con nata', label: 'FRESASNATA', price: 3 },
      ];
    } else {
      this.olores = [];
    }
  }

  onSubmit() {
    console.log('Formulario enviado:', this.candleForm);
    const descripcion = `Vela de ${this.candleForm.vaso} con forma ${this.candleForm.recipiente} y olor a ${this.candleForm.olor}`;
    let precio = 0;
  
    // Buscar el precio del recipiente seleccionado
    const recipiente = this.recipientes.find(r => r.value === this.candleForm.recipiente);
    if (recipiente) {
      precio += recipiente.price;
    }
  
    // Buscar el precio del olor seleccionado
    const olor = this.olores.find(o => o.value === this.candleForm.olor);
    if (olor) {
      precio += olor.price;
    }
  
    // Llamar a la función para agregar al carrito (esto puede ser un servicio que gestiona el carrito).
    this.cartService.addToCart({
      name: descripcion,
      price: precio,
      image: '/assets/vela-generica.png', // Usa una imagen por defecto o una generada si tienes
    });
      
    // Ir a la página de velas (con un pequeño retardo para simular la transición).
    this.goBack();
  }
  


  goBack() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/velas']);
    }, 1000);
  }

  goToHome() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/']);
    }, 1000);
  }
}