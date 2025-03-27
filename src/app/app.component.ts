import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'], // <-- Corrección aquí
    standalone: false
})

export class AppComponent  {
  constructor(
    private translate: TranslateService,
    private router: Router
  ) {
    this.translate.setDefaultLang('es'); // Idioma por defecto
    this.translate.use('es'); // Activar idioma español
  }


  ngOnInit() {}
  showWelcome = false;
  title = 'AuradePaz';


}
