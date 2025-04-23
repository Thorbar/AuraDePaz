import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CandleService } from '../services/candle.service'; // Importar el servicio de velas
import { TranslateService, LangChangeEvent } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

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

  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    private router: Router,
    private candleService: CandleService // Inyectar el servicio
  ) {}

  ngOnInit(): void {
    const velaId = this.route.snapshot.paramMap.get('id');

    if (velaId) {
      const candle = this.candleService.getCandleByName(velaId);
      if (candle) {
        this.currentCandle = candle;
        this.velaImage = candle.image;
        this.translateCandle(candle);
      } else {
        this.goBack();
      }
    }
    // Si cambia el idioma, volvemos a traducir la vela actual
    this.langChangeSub = this.translate.onLangChange.subscribe(() => {
      if (this.currentCandle) {
        this.translateCandle(this.currentCandle);
      }
    });
  }

  translateCandle(candle: any) {
    this.translate.get(candle.descriptionKey).subscribe((translated) => {
      this.velaDescription = translated;
    });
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

  ngOnDestroy() {
    if (this.langChangeSub) {
      this.langChangeSub.unsubscribe();
    }
  }
}
