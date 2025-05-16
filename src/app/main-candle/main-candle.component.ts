import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-main-candle',
  standalone: false,
  templateUrl: './main-candle.component.html',
  styleUrl: './main-candle.component.css'
})
export class MainCandleComponent implements OnInit {
  fadeClass = 'fade-in';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.fadeClass = 'fade-in'; // Asegura la animación al entrar
  }
    // Método para redirigir al formulario
    goToCreateCandle() {
      this.fadeClass = 'fade-out'; // Activa fade-out
      setTimeout(() => {
        this.router.navigate(['/create-candle']);
      }, 1000);
    }

  velasDulces() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/velas-dulces']);
    }, 1000);
  }

  velasMistica() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/velas-misticas']);
    }, 1000);
  }

  velasOtras() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/velas-otras']);
    }, 1000);
  }
  velasNavidad() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/velas-navidad']);
    }, 1000);
  }
  velasHalloween() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/velas-halloween']);
    }, 1000);
  }
  velasSantJordi() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/velas-sant-Jordi']);
    }, 1000);
  }

  goToHome() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/']);
    }, 1000);
  }
}
