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
        name: 'VELACAPPUCCINO',
        price: 13,
        image: 'assets/velas/vela1.jpg',
        descriptionKey: 'DESCCAPPUCCINO',
      },
      {
        name: 'VELAFRESASNATA',
        price: 14.5,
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

  getCandleByName(name: string) {
    return this.candles.find((candle) => candle.name === name);
  }
}
