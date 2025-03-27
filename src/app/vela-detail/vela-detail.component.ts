import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CandleService } from '../services/candle.service'; // Importar el servicio de velas

@Component({
  selector: 'app-vela-detail',
  templateUrl: './vela-detail.component.html',
  styleUrls: ['./vela-detail.component.css'],
  standalone: false,
})
export class VelaDetailComponent implements OnInit {
  velaImage: string = '';
  velaDescription: string = '';
  fadeClass = 'fade-in';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private candleService: CandleService // Inyectar el servicio
  ) {}

  ngOnInit(): void {
    const velaId = this.route.snapshot.paramMap.get('id');

    // Verifica si velaId es null o vacío
    if (velaId) {
      const candle = this.candleService.getCandleByName(velaId);
      if (candle) {
        this.velaImage = candle.image;
        this.velaDescription = candle.description;
      } else {
        // Manejar el caso en que no se pasa el id correctamente
        console.error('Vela ID no proporcionado o incorrecto');
        // O puedes redirigir a otra página si es necesario
        this.goBack();
      }
    }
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
