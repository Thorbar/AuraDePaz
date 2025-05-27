import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CandleOtrasService {
  candles: any[] = [];

  private initCandles() {

    this.candles = [
      {
        name: 'VELASETA',
        slug: 'Seta',
        price: 20,
        weight: 500,
        image: 'assets/velas/vela3.jpg',
        descriptionKey: 'DESCSETA'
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
