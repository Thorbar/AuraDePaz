import { Component, EventEmitter, Output, DestroyRef, inject } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { CartService } from '../services/cart.service'; // Importar el servicio
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-main-screen',
  templateUrl: './main-screen.component.html',
  styleUrl: './main-screen.component.css',
  standalone: false
})
export class MainScreenComponent {

  private destroyRef = inject(DestroyRef);
  selectedLanguage: string = 'es';
  selectedLanguageLabel: string = 'Español';
  currentFlag: string = 'assets/idiomas/es.jpg';
  @Output() clickLogo = new EventEmitter<void>();

  // Lista de idiomas disponibles
  languages = [
    { code: 'es', label: 'Español', flag: 'assets/idiomas/es.jpg' },
    { code: 'cat', label: 'Català', flag: 'assets/idiomas/cat.jpg' },
    { code: 'uk', label: 'English', flag: 'assets/idiomas/uk.jpg' },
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
    private cartService: CartService
  ) {
    // Recuperar el idioma almacenado
    const savedLanguage = (localStorage.getItem('selectedLanguage') === 'en' ? 'uk' : localStorage.getItem('selectedLanguage')) || 'es';
    this.selectedLanguage = this.languages.some(l => l.code === savedLanguage) ? savedLanguage : 'es';
    localStorage.setItem('selectedLanguage', this.selectedLanguage);
    this.translate.setDefaultLang('es');
    this.translate.use(this.selectedLanguage);

    const lang = this.languages.find(l => l.code === this.selectedLanguage);
    if (lang) {
      this.selectedLanguageLabel = lang.label;
      this.currentFlag = lang.flag;
    }
  }
 async ngOnInit() {
    // Actualizamos registre del carrito
    this.cartService.cartCount$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(count => {
      this.cartCount = count; 
    })
    const cookiesAccepted = localStorage.getItem('cookiesAccepted');
    this.showCookiesBanner = !cookiesAccepted;
    
    this.afAuth.authState.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(user => {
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

      } else {
        this.userName = null;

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
    document.documentElement.lang = selectedCode === 'uk' ? 'en' : selectedCode === 'cat' ? 'ca' : 'es';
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
      localStorage.removeItem('userData');
      localStorage.removeItem('userEmail');
      sessionStorage.removeItem('userData');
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
