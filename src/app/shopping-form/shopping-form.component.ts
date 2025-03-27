import { Component, ViewChild } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AlertComponent } from '../alert/alert.component';
import { saveAs } from 'file-saver'; // Importa la librería para guardar el archivo

@Component({
  selector: 'app-shopping-form',
  templateUrl: './shopping-form.component.html',
  standalone: false,
  styleUrls: ['./shopping-form.component.css'],
})
export class ShoppingFormComponent {
  fadeClass = 'fade-in';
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
    aacc: '',
    country: '',
    phoneNumber: '',
  };

  message = '';
  @ViewChild(AlertComponent) alertComponent!: AlertComponent;
  isLoading = false;
  buttonState = {
    isDisabled: false,
    isHoverDisabled: false,
  };

  constructor(private router: Router, private translate: TranslateService) {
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
  // Método para guardar los datos del usuario en un archivo de texto
  saveUserDataToFile() {
    sessionStorage.setItem('userData', JSON.stringify(this.newUser));
    sessionStorage.setItem('userLocation', JSON.stringify(this.newUser.aacc));
    console.log(
      'Datos guardados en localStorage:',
      JSON.parse(sessionStorage.getItem('userData')!)
    ); // Recupéralo para verificar que se guardó correctamente
    /*
    const dataToSave = JSON.stringify(this.newUser); // Convierte el objeto a cadena JSON
    const blob = new Blob([dataToSave], { type: 'text/plain;charset=utf-8' }); // Crea un Blob con los datos
    saveAs(blob, '/shopping-form-stored-data.txt'); // Guarda el archivo con el nombre "shopping-form-stored-data.txt"
    */
  }

  async submitForm() {
    if (this.isFormValid()) {
      this.isLoading = true; // Activa el estado de carga
      try {
        // Guarda los datos del formulario en un archivo de texto
        console.log('userLocation');
        this.saveUserDataToFile();
        setTimeout(() => {
          this.router.navigate(['/payment-method']);
        }, 2000); // Redirige después de 2 segundos (ajustable)
        // Muestra un mensaje de éxito
        const successMessage = this.translate.instant('FORM_SUBMITTED');
        this.alertComponent.showAlerts(successMessage, 'success');
        setTimeout(() => this.alertComponent.cancel(), 4000);
      } catch (error) {
        console.error('Error al enviar el formulario:', error);
      } finally {
        this.isLoading = false;
      }
    }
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
      },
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
        type: 'string', // Cambiado a string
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

      if (
        field.type === 'string' &&
        field.key != 'email' &&
        field.key != 'postal_code'
      ) {
        if (!value) {
          missingFields.push(
            this.translate.instant(`${field.key.toUpperCase()}VACIO`, {
              Nombre: field.label,
            })
          );
        } else if (!field.regex.test(value)) {
          missingFields.push(
            this.translate.instant(`${field.key.toUpperCase()}INVALIDO`, {
              Nombre: field.label,
            })
          );
        } else if (value.length < field.min) {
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
        if (!this.newUser.email) {
          missingFields.push(
            this.translate.instant('EMAILVACIO', { Nombre: field.label })
          );
        } else {
          if (!this.isValidEmail(this.newUser.email)) {
            missingFields.push(
              this.translate.instant('EMAILINCORRECTO', { Nombre: field.label })
            );
          }
        }
      }
    });

    if (missingFields.length > 0) {
      const message = missingFields
        .map((field) => this.translate.instant(field))
        .join('<br>');
      this.showAlert(message);
      this.hideButtons();
      const alertSubscription = this.alertComponent.alertClosed.subscribe(
        () => {
          alertSubscription.unsubscribe();
          this.showButtons();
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
