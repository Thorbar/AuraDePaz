import { Component, ChangeDetectorRef, ViewChild } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import {
  getAuth,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { TranslateService } from '@ngx-translate/core';
import { AlertComponent } from '../alert/alert.component';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  standalone: false,
})
export class LoginComponent {
  user: string = '';
  password: string = '';
  errorMessage: string = '';
  fadeClass = 'fade-in';
  isLoading = false;
  @ViewChild(AlertComponent) alertComponent!: AlertComponent;
  confirmEmailReset = false;
  selectedLanguage: string = 'es';
  selectedLanguageLabel: string = 'Español';
  currentFlag: string = 'assets/idiomas/es.jpg';
  isLogged = false;

  // Lista de idiomas disponibles
  languages = [
    { code: 'es', label: 'Español', flag: 'assets/idiomas/es.jpg' },
    { code: 'cat', label: 'Català', flag: 'assets/idiomas/cat.jpg' },
    { code: 'en', label: 'English', flag: 'assets/idiomas/uk.jpg' },
  ];

  private confirmSubscription!: Subscription;
  private cancelSubscription!: Subscription;

  constructor(
    private router: Router,
    private afAuth: AngularFireAuth,
    private translate: TranslateService
  ) {
    const savedLanguage = localStorage.getItem('selectedLanguage');
    this.selectedLanguage = savedLanguage || 'es';
    this.translate.setDefaultLang(this.selectedLanguage);
    this.translate.use(this.selectedLanguage);

    /*  // Detecta cuando se navega a esta página y activa la animación de entrada
      this.router.events.subscribe(event => {
        if (event instanceof NavigationEnd && event.url === '/login') {
          this.fadeClass = 'fade-in';
        }
      });*/
  }

  ngOnInit() {
    this.isLoading = false;
    this.afAuth.authState.subscribe((user) => {
      if (user) {
        console.log(
          'Usuario autenticado',
          user,
          'idioma: ',
          this.selectedLanguage
        );
      } else {
        console.log('Usuario no autenticado');
      }
    });
    // Detecta si hay un idioma en la URL
    const urlParams = new URLSearchParams(window.location.search);
    const langParam = urlParams.get('lang');

    if (langParam) {
      this.changeLanguage(langParam); // Cambia el idioma al de la URL
    }
  }

  onLanguageChange(event: any) {
    const selectedLang = event.target.value;
    this.selectedLanguage = selectedLang;
    this.translate.use(selectedLang);

    this.changeLanguage(selectedLang);
  }

  changeLanguage(langCode: string) {
    this.selectedLanguage = langCode;

    this.updateFlag(langCode);

    // Guarda la selección de idioma en el localStorage
    localStorage.setItem('selectedLanguage', langCode);
  }
  // Método para actualizar la bandera según el idioma seleccionado
  updateFlag(languageCode: string) {
    const selectedLang = this.languages.find(
      (lang) => lang.code === languageCode
    );
    if (selectedLang) {
      this.currentFlag = selectedLang.flag; // Actualiza la bandera
    }
  }

  goToHome() {
    this.fadeClass = 'fade-out'; // Activa fade-out
    setTimeout(() => {
      this.router.navigate(['/']); // Cambia de pantalla después de la animación
    }, 1000);
  }

  //Funcion para comprobar si user logged al ir a realizar pago
  isUserLogged() {
    console.log(1);
    this.isLogged = true;
    return this.isLogged;
  }

  login() {
    console.log('user', this.user, 'pwd', this.password);
    const auth = getAuth();

    // Verificar si el email y contraseña son correctos usando Firebase Authentication
    signInWithEmailAndPassword(auth, this.user, this.password)
      .then((userCredential) => {
        this.isLoading = true;
        // Usuario logeado correctamente
        const user = userCredential.user;
        const email = userCredential.user.email;
        console.log(
          'Usuario uid:',
          user.uid,
          ' token',
          user.getIdToken,
          'USER: ',
          auth
        );
        if (userCredential.user.email) {
          sessionStorage.setItem('userEmail', email || 'NA');
          console.log('Email guardado en sessionStorage:', email || 'NA');
          localStorage.setItem('loginTime', new Date().toString()); // Guarda la hora del login
        } else {
          console.error('El email es nulo o indefinido');
        }
        this.goToHome();

        // Guardar información del usuario en localStorage
        /* localStorage.setItem('user', this.user);  // Guarda el token
      localStorage.setItem('loginTime', new Date().toString()); // Guarda la hora del login
      */
        // Redirigir a la página principal después del login
        this.goToHome();
      })
      .catch((error) => {
        // Si hay un error (usuario no encontrado, contraseña incorrecta, etc.)
        this.isLoading = false;
        this.errorMessage = 'Usuario o contraseña incorrectos';
        console.error(error.message);

        // Mostrar un mensaje de error
        alert(this.errorMessage); // Puedes usar tu `AlertComponent` aquí si prefieres
      });
    this.isLoading = false;
  }

  forgotPassword() {
    // Lógica para la recuperación de contraseña
    if (!this.user) {
      // Mostrar alerta con solo botón de aceptar
      const errorMessage = this.translate.instant('ENTER_EMAIL_OR_USERNAME');
      this.alertComponent.showAlerts(errorMessage, 'info');
      console.log('ENTER_EMAIL_OR_USERNAME');
      setTimeout(() => {
        this.alertComponent.cancel(); // Oculta el mensaje después del tiempo especificado
      }, 2500);
      return;
    } else {
      this.isLoading = true; // Activa el spinner
      const auth = getAuth();
      const emailToRecover = this.user;

      // Mostrar alerta de confirmación
      const confirmMessage = this.translate.instant('CONFIRM_PASSWORD_RESET');
      this.alertComponent.showAlerts(confirmMessage, 'confirm');
      console.log(3);
      // Suscribirse a las respuestas de la alerta
      this.confirmSubscription = this.alertComponent.onConfirm.subscribe(() => {
        this.confirmEmailReset = true;
        this.sendPasswordReset(auth, emailToRecover);
      });

      this.cancelSubscription = this.alertComponent.onCancel.subscribe(() => {
        console.log(
          'El usuario ha cancelado el envío del correo de recuperación de contraseña.'
        );
        this.isLoading = false; // Desactiva el spinner
      });
      this.isLoading = false; // Desactiva el spinner
    }
  }

  private sendPasswordReset(auth: any, emailToRecover: string) {
    if (this.confirmEmailReset) {
      const lang = this.translate.currentLang || 'es'; // Detecta el idioma actual

      const actionCodeSettings = {
        url: `https://auradepaz.es/login?lang=${lang}`, // Cambia según tu dominio
        handleCodeInApp: true,
      };

      sendPasswordResetEmail(auth, emailToRecover, actionCodeSettings)
        .then(() => {
          console.log(4);
          // Mostrar mensaje de éxito y cerrar después de 2 segundos
          const successMessage = this.translate.instant('RESET_EMAIL_SENT');
          this.alertComponent.showAlerts(successMessage, 'soli');
          setTimeout(() => this.alertComponent.cancel(), 3500);
        })
        .catch((error) => {
          console.log(5);

          console.log('error ', error);
          let errorMessage = '';
          switch (error.code) {
            case 'auth/user-not-found':
              console.log(6);

              errorMessage = this.translate.instant('USER_NOT_FOUND');
              break;
            case 'auth/invalid-email':
              console.log(7);

              errorMessage = this.translate.instant('INVALID_EMAIL');
              break;
            default:
              console.log(8, errorMessage, '', error.code);

              errorMessage = this.translate.instant('RESET_EMAIL_FAILED');
              break;
          }
          // Mostrar mensaje de error y cerrar después de 2 segundos
          this.alertComponent.showAlerts(errorMessage, 'error');
          setTimeout(() => this.alertComponent.cancel(), 3500);
        });
    }
  }

  goToCreateAccount() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/create-account']);
    }, 1000);
  }
}
