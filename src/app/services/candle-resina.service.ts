import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CandleResinaService {
  candles: any[] = [];



  private initCandles() {

    this.candles = [
      {
        name: 'VELASETA',
        price: 15.5,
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

  getCandleByName(name: string) {
    return this.candles.find((candle) => candle.name === name);
  }
}
