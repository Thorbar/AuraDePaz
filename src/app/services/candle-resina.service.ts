import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CandleResinaService {
  candles: any[] = [];



  private initCandles() {

    this.candles = [
      {
        name: 'Prueba',
        slug: 'Prueba',
        price: 104.5,
        weight: 350,
        image: 'assets/velas/velaPrueba.jpg',
        descriptionKey: 'DESCPRUEBA',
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
