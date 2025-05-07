
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CandleService } from '../services/candle.service'; // Importar el servicio de velas
import { TranslateService, LangChangeEvent } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { CandleResinaService } from '../services/candle-resina.service';
import { CandleOtrasService } from '../services/candle-otras.service';
import { Location } from '@angular/common';


@Component({
  selector: 'app-vela-detail',
  templateUrl: './vela-detail.component.html',
  styleUrls: ['./vela-detail.component.css'],
  standalone: false,
})
export class VelaDetailComponent implements OnInit {
  velaImage: string = '';
  velaDescription: string = '';
  currentCandle: any;
  fadeClass = 'fade-in';
  langChangeSub!: Subscription;
  returnTo: string = '';

  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    private router: Router,
    private candleService: CandleService, // CandleResinaService Inyectar el servicio
    private CandleResinaService: CandleResinaService,
    private CandleOtrasService: CandleOtrasService,
    private location: Location

  ) {}

ngOnInit(): void {
  const velaId = this.route.snapshot.paramMap.get('id');
  const fullUrl = this.router.url;

  // Detectar ruta base
  if (fullUrl.includes('velas-dulces')) {
    this.returnTo = '/velas-dulces';
  } else if (fullUrl.includes('velas-misticas')) {
    this.returnTo = '/velas-misticas';
  } else if (fullUrl.includes('velas-otras')) {
    this.returnTo = '/velas-otras';
  }

  // Mapa de rutas a servicios
  const serviceMap: { [key: string]: any } = {
    '/velas-dulces': this.candleService,
    '/velas-misticas': this.CandleResinaService,
    '/velas-otras': this.CandleOtrasService,
  };

  const selectedService = serviceMap[this.returnTo];

  if (velaId && selectedService) {
    const candle = selectedService.getCandleByName(velaId);
    if (candle) {
      this.currentCandle = candle;
      this.velaImage = candle.image;
      this.translateCandle(candle);
    } else {
      console.error('Vela no encontrada para:', velaId);
    }
  } else {
    console.error('Ruta o vela inválida:', this.returnTo, velaId);
  }
}

  translateCandle(candle: any) {
    this.translate.get(candle.descriptionKey).subscribe((translated) => {
      this.velaDescription = translated;
    });
  }

  goBack() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate([this.returnTo]);
    }, 1000);
  }
  goToHome() {
    this.fadeClass = 'fade-out'; // Activa fade-out
    setTimeout(() => {
      this.location.back(); // Regresa a la ruta anterior del navegador
    }, 1000);
  }

  ngOnDestroy() {
    if (this.langChangeSub) {
      this.langChangeSub.unsubscribe();
    }
  }
}