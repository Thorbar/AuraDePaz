import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-create-candle',
  standalone: false,
  templateUrl: './create-candle.component.html',
  styleUrls: ['./create-candle.component.css'],
})
export class CreateCandleComponent {
  candleForm = {
    vaso: 'seta',
    olor: 'vainilla',
    tamano: 'pequeño',
  };
  fadeClass = 'fade-in';
  constructor(private router: Router) {}

  onSubmit() {
    console.log('Formulario enviado:', this.candleForm);
    // Aquí puedes agregar la lógica para crear una vela
  }
  goBack() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/velas']); // Regresa a la página de velas
    }, 1000);
  }

  goToHome() {
    this.fadeClass = 'fade-out'; // Activa fade-out
    setTimeout(() => {
      this.router.navigate(['/']); // Cambia de pantalla después de la animación
    }, 1000);
  }
}
