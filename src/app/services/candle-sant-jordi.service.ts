import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CandleSantJordiService {
  candles: any[] = [];

  private initCandles() {

    this.candles = [
      {
        name: 'PruebaSantJordi',
        slug: 'PruebaSantJordi',
        price: 104.5,
        weight: 450,
        image: 'assets/velas/velaPruebaSantJordi.jpg',
        descriptionKey: 'DESCPRUEBASANTJORDI',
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
