import { Component, EventEmitter, Output } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { CartService } from '../services/cart.service'; // Importar el servicio

@Component({
  selector: 'app-main-screen',
  templateUrl: './main-screen.component.html',
  styleUrl: './main-screen.component.css',
  standalone: false
})
export class MainScreenComponent {

  selectedLanguage: string = 'es';
  selectedLanguageLabel: string = 'Español';
  currentFlag: string = 'assets/es.jpg';
  @Output() clickLogo = new EventEmitter<void>();

  languages = [
    { code: 'es', label: 'Español', flag: 'assets/es.jpg' },
    { code: 'cat', label: 'Català', flag: 'assets/cat.jpg' },
    { code: 'en', label: 'English', flag: 'assets/uk.jpg' }
  ];

  showWelcome = true;
  userName: string | null = null;
  userIcon: string = 'assets/usuario.jpg';
  carroIcon: string = 'assets/carroCompra.jpg';
  showUserInfo = false;
  private userInfoTimeout: any;
  cartCount: number = 0;

  //fadeClass = 'fade-in';


  constructor(
    private router: Router,
    private translate: TranslateService,
    private afAuth: AngularFireAuth,
    private cartService: CartService
  ) {
    const savedLanguage = localStorage.getItem('selectedLanguage');
    this.selectedLanguage = savedLanguage || 'es';
    this.translate.setDefaultLang(this.selectedLanguage);
    this.translate.use(this.selectedLanguage);
  }

  ngOnInit() {
    this.showWelcome = true;
    this.cartService.cartCount$.subscribe(count => {
      this.cartCount = count; // Aquí se actualiza cartCount cada vez que cambia en el servicio
    })
    /*
    this.afAuth.authState.subscribe(user => {
      if (user) {
        this.userName = user.displayName || user.email;
      } else {
        this.userName = null;
      }
    });*/
  }

  changeLanguage(langCode: string) {
    this.selectedLanguage = langCode;
    this.updateFlag(langCode);
    localStorage.setItem('selectedLanguage', langCode);
  }

  updateFlag(languageCode: string) {
    const selectedLang = this.languages.find(lang => lang.code === languageCode);
    if (selectedLang) {
      this.currentFlag = selectedLang.flag;
    }
  }

  velas() {
    this.router.navigate(['/velas']);
  }

  incienso() {
    console.log("incienso");
  }

  login() {
    this.router.navigate(['/login']);
  }

  showUserInfoBox() {
    this.showUserInfo = true;
    clearTimeout(this.userInfoTimeout); // Evita que se cierre si vuelve a entrar
  }

  hideUserInfoBox() {
    this.userInfoTimeout = setTimeout(() => {
      this.showUserInfo = false;
          //this.fadeClass = 'fade-out';

    }, 1500); // 3 segundos de margen
  }

  goToPersonalData() {
    console.log("Ir a datos personales");
  }

  goToHistory() {
    console.log("Ir a historial");
  }

  logout() {
    this.afAuth.signOut().then(() => {
      this.router.navigate(['/']);
    });
  }


  goToCarro() {
    this.router.navigate(['/shopping-cart']);
  }

  carroCompra() {
    console.log("Carro");
  }


  goToHome() {
    this.clickLogo.emit();
  }


}
