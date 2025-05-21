import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CandleHalloweenService {
  candles: any[] = [];

  private initCandles() {

    this.candles = [
      {
        name: 'PruebaHalloween',
        slug: 'PruebaHalloween',
        price: 104.5,
        weight: 500,
        image: 'assets/velas/velaPruebaHalloween.jpg',
        descriptionKey: 'DESCPRUEBAHALLOWEEN',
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
