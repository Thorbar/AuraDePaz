import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { FirestoreService } from './services/firestore.service';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'], // <-- Corrección aquí
    standalone: false
})

export class AppComponent  {
  constructor(
    private translate: TranslateService,
    private router: Router,
    private FirestoreService: FirestoreService

  ) {
    this.translate.setDefaultLang('es'); // Idioma por defecto
    this.translate.use(localStorage.getItem('selectedLanguage') === 'en' ? 'uk' : localStorage.getItem('selectedLanguage') || 'es'); // Activar idioma español
  }
  showWelcome = false;
  title = 'AuradePaz';
  pigmentos: any[] = [];
  olores: any[] = [];
  
  ngOnInit() {
    const lastVisit = localStorage.getItem('lastVisit');
    const lastDataUpdate = localStorage.getItem('lastDataUpdate');
  
    if (lastVisit && lastDataUpdate) {
      const today = new Date().toISOString().split('T')[0];
      if (lastVisit === today) {
        this.useLocalData(); // no cargamos desde servidor
        return;
      }
    }
  
    //this.loadDataFromFirebase(); // si es nuevo día o no hay cache
  }
 
  useLocalData() {
    const pigmentos = JSON.parse(localStorage.getItem('pigmentos') || '[]');
    const olores = JSON.parse(localStorage.getItem('olores') || '[]');
    this.pigmentos = pigmentos;
    this.olores = olores;
  }
  
//Para guardar datos en el local del cliente, asi no consumimos tanta conexion de bbdd
  loadDataFromFirebase() {
    this.FirestoreService.getDatos().subscribe((data: any) => {
      this.pigmentos = data.pigmentos;
      this.olores = data.olores;
      localStorage.setItem('pigmentos', JSON.stringify(data.pigmentos));
      localStorage.setItem('olores', JSON.stringify(data.olores));
      localStorage.setItem('lastVisit', new Date().toISOString().split('T')[0]);
      localStorage.setItem('lastDataUpdate', new Date().toISOString());
    });
  }
  

}
