// candle.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CandleService {
  candles = [
    {
      name: 'Capuccino',
      price: 3,
      image: 'assets/velas/vela1.jpg',
      description: 'Vela compuesta por materiales orgánicos...',
    },
    {
      name: 'Fresas Con Nata',
      price: 4.5,
      image: 'assets/velas/vela2.jpg',
      description: 'Vela casera hecha a mano...',
    },
    {
      name: 'Seta',
      price: 8.5,
      image: 'assets/velas/vela3.jpg',
      description: 'Vela casera hecha a mano...',
    },
  /*  {
      name: 'Gato',
      price: 7.5,
      image: 'assets/velas/vela4.jpg',
      description: 'Vela casera hecha a mano...',
    },*/
    // Aquí se pueden agregar más velas
  ];

  constructor() {}

  getCandles() {
    return this.candles;
  }

  getCandleByName(name: string) {
    return this.candles.find((candle) => candle.name === name);
  }
}
