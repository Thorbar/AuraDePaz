import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { CartService } from '../services/cart.service';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-create-candle',
  standalone: false,
  templateUrl: './create-candle.component.html',
  styleUrls: ['./create-candle.component.css'],
})
export class CreateCandleComponent {
  candleForm = {
    vaso: '',
    modelo: '',
    recipiente: '',
    olor: '',
    pigmento: ''
  };
  
  vasos = [
    { value: 'cristal', label: 'CRISTAL' },
    { value: 'resina', label: 'RESINA' }
  ];
  
  modelo: { value: string; label: string}[] = [];
  recipientes: { value: string; label: string; price: number }[] = [];
  olores: { value: string; label: string}[] = [];

  pigmentos: { value: string; label: string; image: string }[] = [
    { value: 'MAGENTA', label: 'MAGENTA', image: 'assets/pigmento/magenta.jpg' },
    { value: 'AMARILLOLIMON', label: 'AMARILLOLIMON', image: 'assets/pigmento/amarillo-limon.jpg' },
    { value: 'MALVAINTENSO', label: 'MALVAINTENSO', image: 'assets/pigmento/malva-intenso.jpg' },
    { value: 'GRISCALIDO', label: 'GRISCALIDO', image: 'assets/pigmento/gris-cálido.jpg' },
    { value: 'NARANJACALABAZA', label: 'NARANJACALABAZA', image: 'assets/pigmento/naranja-calabaza.jpg' },
    { value: 'AZULCIELO', label: 'AZULCIELO', image: 'assets/pigmento/azul-cielo.jpg' },
    { value: 'ROJO', label: 'ROJO', image: 'assets/pigmento/rojo.jpg' },
    { value: 'GRIS', label: 'GRIS', image: 'assets/pigmento/gris.jpg' },
    { value: 'VERDEMANZANA', label: 'VERDEMANZANA', image: 'assets/pigmento/verde-manzana.jpg' }
  ];
  
  

  fadeClass = 'fade-in';

  constructor
  ( private router: Router,   
    private cartService: CartService,              
    private translate: TranslateService
  ){}

  

  onVasoChange() {
    this.candleForm.modelo = '';
    this.candleForm.recipiente = '';
    this.candleForm.olor = '';
    this.candleForm.pigmento = '';
    this.recipientes = [];
    this.olores = [];
  
    if (this.candleForm.vaso === 'cristal') {
      // Directamente carga recipientes para cristal
      this.recipientes = [
        { value: 'VasoPequena', label: 'VASOP', price: 14.5 },
        { value: 'VasoGrande', label: 'VASOG', price: 15 }
      ];
    }
  }
  
  onModeloChange() {
    this.candleForm.recipiente = '';
    this.candleForm.olor = '';
    this.candleForm.pigmento = '';
    this.recipientes = [];
    this.olores = [];
  
    if (this.candleForm.vaso === 'resina') {
      if (this.candleForm.modelo === 'normal') {
        this.recipientes = [
          { value: 'Barca', label: 'BARCA', price: 16 },
          { value: 'Pequena', label: 'PEQUENA', price: 10 },
          { value: 'Mediana', label: 'MEDIANA', price: 13 },
          { value: 'Seta', label: 'SETA', price: 20 },
        ];
      } else if (this.candleForm.modelo === 'mistica') {
        this.recipientes = [
          { value: 'Barca', label: 'BARCA', price: 18 },
          { value: 'Pequena', label: 'PEQUENA', price: 12 },
          { value: 'Mediana', label: 'MEDIANA', price: 15 },
        ];
      }
    }
  }
  
  getPigmentImage(pigmento: string): string {
    const selectedPigment = this.pigmentos.find(p => p.value === pigmento);
    return selectedPigment ? selectedPigment.image : '';
  }
  
  onRecipienteChange() {
    this.candleForm.olor = '';
    this.olores = [];
  
    if (this.candleForm.vaso === 'cristal') {
      this.olores = [
        { value: 'Capuchino', label: 'CAPUCHINO' },
        { value: 'Chocolate', label: 'CHOCOLATE' },
        { value: 'Fresas con nata', label: 'FRESASNATA' },
        { value: 'Macaron de Almendra', label: 'MACARONALMENDRA' },
        { value: 'PanRecienHecho', label: 'PANRECIENHECHO' },                    
        { value: 'Vainilla', label: 'VAINILLA' },
      ];
    } else if (this.candleForm.vaso === 'resina') {
      if (this.candleForm.modelo === 'normal') {
        this.olores = [
          { value: 'damaGuadana', label: 'DAMAGUADANA' },
          { value: 'ExplosionFrutal', label: 'EXPLOSIONFRUTAL' },
          { value: 'JazminSandalo', label: 'JAZMINSANDALO' },
          { value: 'ManzanaCanela', label: 'MANZANACANELA' },
          { value: 'NaranjaCanela', label: 'NARANJACANELA' },
          { value: 'peraFresia', label: 'PERAFRESIA' },                      
          { value: 'RaspberryLimon', label: 'RASPBERRYLIMON' },
          { value: 'RopaLimpia', label: 'ROPALIMPIA' },                                            
          { value: 'Rosa', label: 'ROSA' },
          { value: 'Vainilla', label: 'VAINILLA' },
        ];
      } else if (this.candleForm.modelo === 'mistica') {
        this.olores = [
          { value: 'Amatista', label: 'AMATISTA' },
          { value: 'Chakra', label: 'CHAKRA' },
          { value: 'Lavanda', label: 'LAVANDA' },
          { value: 'Palo santo', label: 'PALOSANTO' },                      
        ];
      }
    }
  }
              
  onSubmit() {
    // Buscar objetos completos para usar sus labels (claves de traducción)
    const vasoObj = this.vasos.find(v => v.value === this.candleForm.vaso);
    const recipienteObj = this.recipientes.find(r => r.value === this.candleForm.recipiente);
    const olorObj = this.olores.find(o => o.value === this.candleForm.olor);
    let recipienteTraducido = '';
    let olorTraducido = '';
    let vasoTraducido = '';
    const vela = this.translate.instant('VELADE');
    let forma = '';
    let olora = '';
    let precio = 0;
    let peso = 0;
  
    // Traducir vaso directamente desde una clave fija (si tienes algo como "cristal": "vaso de cristal" en el JSON)
    if (vasoObj) {
      vasoTraducido = this.translate.instant(vasoObj.label);
    }
  
    if (recipienteObj) {
      recipienteTraducido = this.translate.instant(recipienteObj.label);
      precio = recipienteObj.price;
    }
  
    if (olorObj) {
      olorTraducido = this.translate.instant(olorObj.label);
    }
  
    let descripcion = '';
  
    if (this.candleForm.recipiente === "Seta" || this.candleForm.recipiente === "Barca") {
      forma = this.translate.instant('FORMADE');
      olora = this.translate.instant('OLORA');
      vasoTraducido = this.translate.instant('VELASRESINA');
      descripcion = `${vela} ${vasoTraducido} ${forma} ${recipienteTraducido} ${olora} ${olorTraducido}`;
      peso = 500;
    } else {
      olora = this.translate.instant('CONOLOR');
      descripcion = `${vela} ${vasoTraducido} ${recipienteTraducido} ${olora} ${olorTraducido}`;
      peso = 300;
    }
  
    this.cartService.addToCart({
      name: descripcion,
      price: precio,
      image: '/assets/vela-generica.png',
      weight: peso
    });
  
    this.goBack();
  }
  
  


  goBack() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/velas']);
    }, 1000);
  }

  goToHome() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/']);
    }, 1000);
  }
}