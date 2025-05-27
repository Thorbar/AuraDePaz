import { Component, ElementRef, ViewChild,  Injector } from "@angular/core";
import { AngularFireAuth } from "@angular/fire/compat/auth";
import { AngularFirestore } from "@angular/fire/compat/firestore";
import { NavigationEnd, Router } from "@angular/router";
import { TranslateService } from "@ngx-translate/core";
import { AlertComponent } from "../alert/alert.component";
import firebase from "firebase/compat/app";
import { UserService } from "../services/user.service";
import { runInInjectionContext } from '@angular/core';

@Component({
  selector: 'app-create-account',
  standalone: false,
  templateUrl: './create-account.component.html',
  styleUrl: './create-account.component.css',
})
export class CreateAccountComponent  {
  fadeClass = 'fade-in';
  passwordRegister: string = '';
  newUser = {
    firstName: '',
    firstLastName: '',
    secondLastName: '',
    address: '',
    number: '',
    floor: '',
    postal_code: '',
    city: '',
    province: '',
    email: '',
    username: '',
    passwordRegister: '',
    confirmPassword: '',
    aacc: '',
    country: '',
    phoneNumber: '',
  };
  message = '';
  @ViewChild(AlertComponent) alertComponent!: AlertComponent;
  isLoading = false;
  existingUser = String || undefined;
  buttonState = {
    isDisabled: false,
    isHoverDisabled: false,
  };
  
  constructor(
    private router: Router,
    private translate: TranslateService,
    private afAuth: AngularFireAuth,
    private firestore: AngularFirestore,
      private injector: Injector,
    private userService: UserService

  ) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url === '/create-account') {
        this.fadeClass = 'fade-in';
      }
    });
    
  }
  hideButtons() {
    const buttons = document.querySelectorAll('.button-group button');
    buttons.forEach((button) => {
      button.classList.add('hidden');
    });
  }

  showButtons() {
    const buttons = document.querySelectorAll('.button-group button');
    buttons.forEach((button) => {
      button.classList.remove('hidden');
    });
  }

  getCurrentUser() {
    return this.afAuth.authState; // Devuelve un Observable del usuario autenticado
  }

  async register() {
    if (this.isFormValid()) {
      this.isLoading = true; // Activa el estado de carga
      try {
        try {
          //const auth = getAuth();

          const userCredential = await this.afAuth.createUserWithEmailAndPassword(
          //  auth,
            this.newUser.email,
            this.newUser.passwordRegister
          );
          console.log('userCredential', userCredential);
          //const userId = userCredential.user.uid;
          //console.log('userId', userCredential.user.uid);
          console.log('user', userCredential.user);
          const user = userCredential.user;


          // Depuración: antes de crear usuario en Firestore
          console.log('Antes de crear el usuario en Firestore');
          if (user){
            await this.createUserProject(user);
            this.userData();
            console.log('Usuario creado en Firestore correctamente');
            const userCreated = this.translate.instant('USER_CREATED', { user: this.newUser.username });                          

            sessionStorage.setItem('userLocation',JSON.stringify(this.newUser.aacc));
            this.alertComponent.showAlerts(userCreated, 'success');
            setTimeout(() => {
              this.alertComponent.cancel();
              this.router.navigate(['/login']);
            }, 4000);  
          }else{
            // Aquí decides qué hacer si el usuario es null (por ejemplo lanzar error o mostrar alerta)
            console.error('No se pudo obtener el usuario después de crear la cuenta');
          }
        } catch (error: any) {
          if (error.code === 'auth/email-already-in-use') {
            console.log('EMAIL_ALREADY_EXISTS (detectado en createUserWithEmailAndPassword)', this.newUser.email );
            const existingMail = this.translate.instant('EXISTING_MAIL', {
              existingUser: this.newUser.email
            });
            this.alertComponent.showAlerts(existingMail, 'warning');
            setTimeout(() => this.alertComponent.cancel(), 2500);
          } else {
            console.error('Error en la creación del usuario:', error);
            this.router.navigate(['/login']); // Redirige a la página principal después del login
          }
        }
      } catch (error) {
        console.error('Error en register():', error);
      } finally {
        this.isLoading = false;
      }
    }
  }

async createUserProject(user: firebase.User) {
  await runInInjectionContext(this.injector, async () => {
    console.log('usuario ', user);
    console.log('uid ', user.uid);
    await this.firestore.collection("users").doc(user.uid).set({
      uid: user.uid,
      firstName: this.newUser.firstName,
      firstLastName: this.newUser.firstLastName,
      secondLastName: this.newUser.secondLastName,
      address: this.newUser.address,
      number: this.newUser.number,
      floor: this.newUser.floor,
      postal_code: this.newUser.postal_code,
      city: this.newUser.city,
      province: this.newUser.province,
      email: this.newUser.email,
      username: this.newUser.username,
      aacc: this.newUser.aacc,
      country: this.newUser.country,
      phoneNumber: this.newUser.phoneNumber,
      createdAt: new Date(),
      
    });
  });
}
  userData() {
      // Suponiendo que newUser tiene todos los datos introducidos (menos password)
    const userDataToStore = {
      firstName: this.newUser.firstName,
      firstLastName: this.newUser.firstLastName,
      secondLastName: this.newUser.secondLastName,
      address: this.newUser.address,
      number: this.newUser.number,
      floor: this.newUser.floor,
      postal_code: this.newUser.postal_code,
      city: this.newUser.city,
      province: this.newUser.province,
      email: this.newUser.email,
      username: this.newUser.username,
      aacc: this.newUser.aacc,
      country: this.newUser.country,
      phoneNumber: this.newUser.phoneNumber
    };
    // Guardamos el objeto (sin password) en localStorage
    localStorage.setItem('userData', JSON.stringify(userDataToStore));
    console.log('creado userData', userDataToStore);;

  }


  isFormValid() {
    const missingFields: string[] = [];

    const fields = [
      {
        key: 'firstName',
        label: this.translate.instant('Nombre'),
        min: 3,
        max: 20,
        regex: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
        type: 'string',
      },
      {
        key: 'firstLastName',
        label: this.translate.instant('1r Apellido'),
        min: 3,
        max: 25,
        regex: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
        type: 'string',
      },
      {
        key: 'secondLastName',
        label: this.translate.instant('2n Apellido'),
        min: 3,
        max: 25,
        regex: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
        type: 'string',
      },
      {
        key: 'address',
        label: this.translate.instant('Dirección'),
        min: 5,
        max: 50,
        regex: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
        type: 'string',
      },
      {
        key: 'number',
        label: this.translate.instant('Número'),
        min: 1,
        max: 5,
        regex: /^[a-zA-Z0-9\s]+$/,
        type: 'string',
      }, // Acepta números y letras
      {
        key: 'floor',
        label: this.translate.instant('Piso'),
        min: 0,
        max: 4,
        regex: /^[\w\s-]{0,4}$/,
        type: 'string',
      },
      {
        key: 'postal_code',
        label: this.translate.instant('Código Postal'),
        min: 5,
        max: 5,
        regex: /^\d{5}$/,
        type: 'string',
      },
      {
        key: 'city',
        label: this.translate.instant('Ciudad'),
        min: 2,
        max: 25,
        regex: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
        type: 'string',
      },
      {
        key: 'province',
        label: this.translate.instant('Provincia'),
        min: 2,
        max: 25,
        regex: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
        type: 'string',
      },
      {
        key: 'email',
        label: this.translate.instant('Email'),
        min: 5,
        max: 50,
        regex: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        type: 'string',
      }, // Validación para email
      {
        key: 'username',
        label: this.translate.instant('Usuario'),
        min: 3,
        max: 20,
        regex: /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]+$/,
        type: 'string',
      },
      {
        key: 'passwordRegister',
        label: this.translate.instant('Contrasena'),
        min: 8,
        max: 30,
        regex: /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]+$/,
        type: 'string',
      },
      {
        key: 'aacc',
        label: this.translate.instant('Comunidad Autónoma'),
        min: 3,
        max: 20,
        regex: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
        type: 'string',
      },
      {
        key: 'country',
        label: this.translate.instant('País'),
        min: 3,
        max: 20,
        regex: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
        type: 'string',
      },
    ];

    // Función genérica para validar los campos
    fields.forEach((field) => {
      const value = this.newUser[field.key as keyof typeof this.newUser];
      // Validación para campos de tipo string
      if (
        field.type === 'string' &&
        field.key != 'email' &&
        field.key != 'passwordRegister' &&
        field.key != 'postal_code'
      ) {
        if (!value) {
          missingFields.push(
            this.translate.instant(`${field.key.toUpperCase()}VACIO`, {
              Nombre: field.label,
            })
          );
          console.log('1', field.label, '11', field.key);
        } else if (!field.regex.test(value)) {
          missingFields.push(
            this.translate.instant(`${field.key.toUpperCase()}INVALIDO`, {
              Nombre: field.label,
            })
          );
        } else if (value.length < field.min) {
          console.log('2', field.label);
          missingFields.push(
            this.translate.instant(`${field.key.toUpperCase()}CORTO`, {
              Nombre: field.label,
            })
          );
        } else if (value.length > field.max) {
          missingFields.push(
            this.translate.instant(`${field.key.toUpperCase()}LARGO`, {
              Nombre: field.label,
            })
          );
        }
      }

      if (field.key === 'postal_code') {
        const postalCode = (value || '').toString().padStart(field.min, '0'); // Usamos padStart para garantizar longitud mínima

        if (postalCode.length < field.min) {
          missingFields.push(
            this.translate.instant(`${field.key.toUpperCase()}CORTO`, {
              Nombre: field.label,
            })
          );
        } else if (postalCode.length > field.max) {
          missingFields.push(
            this.translate.instant(`${field.key.toUpperCase()}LARGO`, {
              Nombre: field.label,
            })
          );
        } else if (field.regex && !field.regex.test(postalCode)) {
          missingFields.push(
            this.translate.instant(`${field.key.toUpperCase()}INVALIDO`, {
              Nombre: field.label,
            })
          );
        }
      }

      // Validación para campos de tipo numérico
      if (field.type === 'number') {
        if (value === undefined || value === null || value === '') {
          // Verificamos si está vacío
          missingFields.push(
            this.translate.instant(`${field.key.toUpperCase()}VACIO`, {
              Nombre: field.label,
            })
          );
        } else if (value.toString().length < field.min) {
          missingFields.push(
            this.translate.instant(`${field.key.toUpperCase()}CORTO`, {
              Nombre: field.label,
            })
          );
        } else if (value.toString().length > field.max) {
          missingFields.push(
            this.translate.instant(`${field.key.toUpperCase()}LARGO`, {
              Nombre: field.label,
            })
          );
        } else if (field.regex && !field.regex.test(value.toString())) {
          missingFields.push(
            this.translate.instant(`${field.key.toUpperCase()}INVALIDO`, {
              Nombre: field.label,
            })
          );
        }
      }
      // Validación para el campo de email
      if (field.key === 'email') {
        // Si el email está vacío, no hacer nada más
        if (!this.newUser.email) {
          missingFields.push(
            this.translate.instant('EMAILVACIO', { Nombre: field.label })
          );
        } else {
          // Verificar si el email tiene formato válido
          if (!this.isValidEmail(this.newUser.email)) {
            missingFields.push(
              this.translate.instant('EMAILINCORRECTO', { Nombre: field.label })
            );
            console.log('📌 Error añadido:', field.label);
          }
        }
      }
      // Validación para el campo passwordRegister
      const password = this.newUser.passwordRegister;
      if (field.key === 'passwordRegister') {
        if (!password) {
          console.log('2', field.label, '22', field.key);
          missingFields.push(
            this.translate.instant('CONTRASENA_VACIA', { Nombre: 'Contraseña' })
          );
        } else if (password.length < 8) {
          missingFields.push(
            this.translate.instant('CONTRASENA_CORTA', { Nombre: 'Contraseña' })
          );
        } else if (
          !/^(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[A-Za-z\d\W_]+$/.test(password)
        ) {
          missingFields.push(
            this.translate.instant('CONTRASENA_INVALIDA', {
              Nombre: 'Contraseña',
            })
          );
        }

        if (this.newUser.passwordRegister !== this.newUser.confirmPassword) {
          missingFields.push('CONTRASEÑAS_DIFERENTES');
        }
      }
    });

    console.log(missingFields);

    if (missingFields.length > 0) {
      const message = missingFields
        .map((field) => this.translate.instant(field))
        .join('<br>');
      this.showAlert(message);
      // Ocultamos los botones si el formulario no es válido con transición
      this.hideButtons();
      const alertSubscription = this.alertComponent.alertClosed.subscribe(
        () => {
          alertSubscription.unsubscribe(); // Evitar múltiples suscripciones
          this.showButtons(); // Restauramos el estado de los botones
        }
      );

      return false;
    }

    return true;
  }

  showAlert(message: string) {
    this.alertComponent.showAlerts(message, 'warning');
  }

  isValidEmail(email: string): boolean {
    if (!email) {
      return false; // Si el campo está vacío, se considera inválido
    }

    // Expresión regular para verificar que el email tiene formato válido
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(email)) {
      return false; // Si no cumple con la expresión regular, es inválido
    }

    // Listas de dominios y extensiones válidas
    const validDomains = ['gmail', 'yahoo', 'outlook', 'hotmail'];
    const validExtensions = ['com', 'org', 'cat', 'es'];

    // Extraer dominio y extensión por separado
    const emailDomain = email.split('@')[1]?.toLowerCase();
    if (!emailDomain) {
      return false;
    }

    // Obtener el nombre del dominio y la extensión
    const domainParts = emailDomain.split('.');
    const domainName = domainParts[0]; // Parte antes del primer punto (ej: gmail)
    const domainExtension = domainParts[1]; // Parte después del primer punto (ej: com)

    if (
      !validDomains.includes(domainName) ||
      !validExtensions.includes(domainExtension)
    ) {
      return false;
    }

    return true;
  }

  cancel() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 1000);
  }
  goToHome() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/']);
    }, 1000);
  }
}
