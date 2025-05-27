import { Component, EventEmitter, Output } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { CartService } from '../services/cart.service'; // Importar el servicio
import { AngularFirestore } from '@angular/fire/compat/firestore';  // compat

@Component({
  selector: 'app-main-screen',
  templateUrl: './main-screen.component.html',
  styleUrl: './main-screen.component.css',
  standalone: false
})
export class MainScreenComponent {

  selectedLanguage: string = 'es';
  selectedLanguageLabel: string = 'Español';
  currentFlag: string = 'assets/idiomas/es.jpg';
  @Output() clickLogo = new EventEmitter<void>();

  // Lista de idiomas disponibles
  languages = [
    { code: 'es', label: 'Español', flag: 'assets/idiomas/es.jpg' },
    { code: 'cat', label: 'Català', flag: 'assets/idiomas/cat.jpg' },
    { code: 'en', label: 'English', flag: 'assets/idiomas/uk.jpg' },
  ];

  showWelcome = true;
  userName: string | null = null;
  userIcon: string = 'assets/usuario.jpg';
  carroIcon: string = 'assets/carroCompra.jpg';
  showUserInfo = false;
  private userInfoTimeout: any;
  cartCount: number = 0;
  showCookiesBanner = false;

  fadeClass = 'fade-in';


  constructor(
    private router: Router,
    private translate: TranslateService,
    private afAuth: AngularFireAuth,
    private firestore: AngularFirestore,
    private cartService: CartService
  ) {
    // Recuperar el idioma almacenado
    const savedLanguage = localStorage.getItem('selectedLanguage' ) ||'es';
    this.selectedLanguage = savedLanguage;
    this.translate.setDefaultLang(savedLanguage);
    this.translate.use(savedLanguage);

    const lang = this.languages.find(l => l.code === this.selectedLanguage);
    if (lang) {
      this.selectedLanguageLabel = lang.label;
      this.currentFlag = lang.flag;
    }
  }
 async ngOnInit() {
    // Actualizamos registre del carrito
    this.cartService.cartCount$.subscribe(count => {
      this.cartCount = count; 
    })
    const cookiesAccepted = localStorage.getItem('cookiesAccepted');
    this.showCookiesBanner = !cookiesAccepted;
    
    this.afAuth.authState.subscribe(user => {
      if (user) {
        const userDataString = localStorage.getItem('userData');
        let username = null;

        if (userDataString) {
          try {
            const userData = JSON.parse(userDataString);
            username = userData.username;
          } catch (e) {
            console.error('Error al parsear userData:', e);
          }
        }

        this.userName = username || user.email || null;
        console.log('Usuario autenticado:', this.userName);
      } else {
        this.userName = null;
        console.log('Usuario no autenticado');
      }
    });

    // Asegurarse de que se mantiene el idioma en cada carga de página
    const storedLang = localStorage.getItem('selectedLanguage') || 'es';
    const lang = this.languages.find(l => l.code === storedLang);
    if (lang) {
      this.selectedLanguage = lang.code;
      this.selectedLanguageLabel = lang.label;
      this.currentFlag = lang.flag;
      this.translate.use(lang.code);
    }
  }

  onLanguageChange(event: Event) {
    const selectedCode = (event.target as HTMLSelectElement).value;
    const lang = this.languages.find(l => l.code === selectedCode);
    if (lang) {
      this.selectedLanguageLabel = lang.label;
      this.currentFlag = lang.flag;
    }

    this.translate.use(selectedCode);
    localStorage.setItem('selectedLanguage', selectedCode);  // Almacenar el idioma correctamente
      // Actualizar selectedLanguage para reflejar el valor en el select
  this.selectedLanguage = selectedCode;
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
    this.router.navigate(['/personal-data']);
  }

  goToHistory() {
    this.router.navigate(['/historial']);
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

  acceptCookies() {
    localStorage.setItem('cookiesAccepted', 'true');
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.showCookiesBanner = false;
    }, 500);
  }
  


  goToHome() {
    this.clickLogo.emit();
  }


}
