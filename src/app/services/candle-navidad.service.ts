import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CandleNavidadService {
  candles: any[] = [];

  private initCandles() {

    this.candles = [
      {
        name: 'PruebaNavidad',
        slug: 'PruebaNavidad',
        price: 104.5,
        weight: 500,
        image: 'assets/velas/velaPruebaNavidad.jpg',
        descriptionKey: 'DESCPRUEBANAVIDAD',
      },

    ];
  }

  constructor() { 
    this.initCandles();
  }
  
  getCandles() {
    return this.candles;
  }

  getCandleByName(slug: string) {
    return this.candles.find((candle) => candle.slug === slug);
  }

}
