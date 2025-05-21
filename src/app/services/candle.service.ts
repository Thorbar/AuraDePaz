// candle.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CandleService {
  candles: any[] = [];



  private initCandles() {

    this.candles = [
      {
        name: 'VELACHOCOLATE',
        slug: 'Chocolate',
        price: 13,
        weight: 300,
        image: 'assets/velas/vela1.jpg',
        descriptionKey: 'DESCCHOCOLATE',
      },
      {
        name: 'VELAFRESASNATA',
        slug: 'Fresas-con-nata',
        price: 14.5,
        weight: 250,
        image: 'assets/velas/vela2.jpg',
        descriptionKey: 'DESCFRESASNATA',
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
