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
import { EmailService } from '../services/email.service';
import { AuthService } from '../services/auth.service';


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
    private translate: TranslateService,
    private emailService: EmailService,
    private AuthService: AuthService
  ) {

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
          user
        );
      } else {
        console.log('Usuario no autenticado');
      }
    });
  }

  login() {
    console.log('user', this.user, 'pwd', this.password);
    const auth = getAuth();
    this.isLoading = true;

    // Verificar si el email y contraseña son correctos usando Firebase Authentication
    signInWithEmailAndPassword(auth, this.user, this.password)
      .then((userCredential) => {
        // Usuario logeado correctamente
        const user = userCredential.user;
        const email = userCredential.user.email;
        //PAra mirar si esta logeado
        if (email) {
          localStorage.setItem('user', this.user);
          localStorage.setItem('userEmail', email);
          localStorage.setItem('loginTime', new Date().toString());
          this.AuthService.login(email); // 👈 Añade esto
          const firebaseUserInfo = JSON.stringify(user, null, 2); // Formatea como JSON bonito
       setTimeout(() => {      
    }, 3000);
        }

        if (userCredential.user.email) {
          localStorage.setItem('user', this.user);
          localStorage.setItem('userEmail', email || 'NA');
          console.log('Email guardado en sessionStorage:', email || 'NA');
          localStorage.setItem('loginTime', new Date().toString()); // Guarda la hora del login
        } else {
          console.error('El email es nulo o indefinido');
        }
        setTimeout(() => {
          const redirect = sessionStorage.getItem('redirectAfterLogin');
          if (redirect === 'payment') {
            this.fadeClass = 'fade-out'; // Activa fade-out
            setTimeout(() => { // 2. Espera a que se vea
            sessionStorage.removeItem('redirectAfterLogin'); // limpia
            this.router.navigate(['/payment-method']); // 3. Navega después
          }, 1000);
                  
          } else {
            this.goToHome(); // Si no viene del carrito, ir al main screen
          }
        }, 1000);
              
      })
      .catch((error) => {
        // Si hay un error (usuario no encontrado, contraseña incorrecta, etc.)
        this.isLoading = false;
        this.errorMessage = this.translate.instant('INCORRECT_DATA');
        console.error(error.message);
        
        this.alertComponent.showAlerts(this.errorMessage, 'error');
        });
        setTimeout(() => {
          this.isLoading = false;      
        }, 2000); 
  }
// Usa getAuth para comunicarse con firebase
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
      // Suscribirse a las respuestas de la alerta
      this.confirmSubscription = this.alertComponent.onConfirm.subscribe(() => {
        this.confirmSubscription.unsubscribe();
        this.cancelSubscription.unsubscribe();
        this.confirmEmailReset = true;
        this.sendPasswordReset(auth, emailToRecover);
      });

      this.cancelSubscription = this.alertComponent.onCancel.subscribe(() => {
        this.confirmSubscription.unsubscribe();
        this.cancelSubscription.unsubscribe();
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
          // Mostrar mensaje de éxito y cerrar después de 2 segundos
          const successMessage = this.translate.instant('RESET_EMAIL_SENT');
          this.alertComponent.showAlerts(successMessage, 'soli');
          setTimeout(() => this.alertComponent.autoClose(), 3500);
        })
        .catch((error) => {
          console.log(5);

          console.log('error ', error);
          let errorMessage = '';
          switch (error.code) {
            case 'auth/user-not-found':
              errorMessage = this.translate.instant('USER_NOT_FOUND');
              break;
            case 'auth/invalid-email':
              errorMessage = this.translate.instant('INVALID_EMAIL');
              break;
            default:
              errorMessage = this.translate.instant('RESET_EMAIL_FAILED');
              break;
          }
          // Mostrar mensaje de error y cerrar después de 2 segundos
          this.alertComponent.showAlerts(errorMessage, 'error');
          setTimeout(() => this.alertComponent.cancel(), 3500);
        });
    }
  }

/*
forgotPassword() {
  if (!this.user) {
    //ANTES DE MOSTRAR ALERTA, BUSCAR SI EL EMAIL EN LA CASILLA USER EXISTE EN FIREBASE, SI EXISTE HACEMOS ALERTA, SI NO ALERTA DE USER NO DADO DE ALTA
    // Mostrar alerta con solo botón de aceptar
    const errorMessage = this.translate.instant('ENTER_EMAIL_OR_USERNAME');
    this.alertComponent.showAlerts(errorMessage, 'info');
    console.log('ENTER_EMAIL_OR_USERNAME');
    setTimeout(() => {
      this.alertComponent.cancel();
    }, 2500);
    return;
  } else {
    this.isLoading = true;
    const emailToRecover = this.user;
    const lang = this.translate.currentLang || 'es'; // Obtener idioma actual

    // Mostrar alerta de confirmación
    const confirmMessage = this.translate.instant('CONFIRM_PASSWORD_RESET');
    this.alertComponent.showAlerts(confirmMessage, 'confirm');

    // Suscribirse a la respuesta de la alerta
    this.confirmSubscription = this.alertComponent.onConfirm.subscribe(() => {
      this.confirmSubscription.unsubscribe();
      this.cancelSubscription.unsubscribe();
      this.confirmEmailReset = true;
      this.emailService.recoverPassword(emailToRecover, lang).then(() => {
        // Mostrar mensaje de éxito
        const successMessage = this.translate.instant('RESET_EMAIL_SENT');
        this.alertComponent.showAlerts(successMessage, 'soli');
        setTimeout(() => this.alertComponent.autoClose(), 3500);
      }).catch((error) => {
        console.log(error);
        const errorMessage = this.translate.instant('RESET_EMAIL_FAILED');
        this.alertComponent.showAlerts(errorMessage, 'error');
        setTimeout(() => this.alertComponent.cancel(), 3500);
      });
    });

    this.cancelSubscription = this.alertComponent.onCancel.subscribe(() => {
      this.confirmSubscription.unsubscribe();
      this.cancelSubscription.unsubscribe();
      console.log('El usuario ha cancelado el envío del correo de recuperación de contraseña.');
      this.isLoading = false;
    });
    this.isLoading = false;
  }
}
*/


  goToCreateAccount() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/create-account']);
    }, 1000);
  }

  
  goToHome() {
    this.fadeClass = 'fade-out'; // Activa fade-out
    setTimeout(() => {
      this.router.navigate(['/']); // Cambia de pantalla después de la animación
    }, 1000);
  }

}

