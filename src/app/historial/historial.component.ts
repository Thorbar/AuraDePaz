import { Component, OnInit, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AlertComponent } from '../alert/alert.component';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-historial',
  standalone: false,
  templateUrl: './historial.component.html',
  styleUrl: './historial.component.css'
})
export class HistorialComponent implements OnInit {

 orders: any[] = [];
  fadeClass = 'fade-in';
  @ViewChild(AlertComponent) alertComponent!: AlertComponent;

  constructor(
    private http: HttpClient,
    private router: Router,
    private translate: TranslateService

) {}

  ngOnInit(): void {
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    const userEmail = userData.email;

    if (!userEmail) return;

    this.http.get<any[]>('http://localhost:3000/get-orders').subscribe({
      next: (data) => {
        this.orders = data.filter(order => order.email === userEmail);
      },
      error: (err) => {
        console.error('Error al cargar historial:', err);
      }
    });
  }
    goToHome() {
    this.fadeClass = 'fade-out'; // Activa fade-out
    setTimeout(() => {
      this.router.navigate(['/']); // Cambia de pantalla después de la animación
    }, 1000);
  }
}