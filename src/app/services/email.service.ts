import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CartItem } from './cart.service';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EmailService {
  lang = localStorage.getItem('selectedLanguage') || 'es';
  private BASE_URL: string;

  constructor(
    private http: HttpClient,
    private translate: TranslateService // Añadimos el servicio de traducción
  ) {
      this.BASE_URL = window.location.hostname === 'localhost'
      ? 'http://localhost:3000'
      : 'https://auradepaz.onrender.com';
  }
   
  checkUserData(): any | null {
    let userData = JSON.parse(sessionStorage.getItem('userData') || 'null');
    if (!userData) {
      userData = JSON.parse(localStorage.getItem('userData') || 'null');
    }
    return userData;
  }

  // Función para traducir los items del carrito
  async translateCartItems(): Promise<string[]> {
    const cartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
    const translatedItems = await Promise.all(
      cartItems.map(async (item: CartItem) => {
        // Obtenemos la traducción del nombre del item
        const translatedName = await firstValueFrom(this.translate.get(item.name));
        return translatedName;
      })
    );
    return translatedItems;
  }

  //Función para enviar email a soporte con los datos del usuario
  async sendUserEmail(amount: number) {
    const userData = this.checkUserData();
    console.log('userData emailService', userData);

    if (!userData.email || !userData.firstName) {
      return Promise.reject('Faltan datos del usuario.');
    }
    
    // Obtener items traducidos
    const translatedItems = await this.translateCartItems();
  
    const data = {
      aacc: userData.aacc,
      address: userData.address,
      city: userData.city,
      email: userData.email,
      firstlastname: userData.firstLastName,
      firstName: userData.firstName,
      floor: userData.floor,
      number: userData.number,
      phoneNumber: userData.phoneNumber,
      postal_code: userData.postal_code,
      province: userData.province,      
      country: userData.country || '',
      secondLastName: userData.secondLastName,
      orderDetails: {
        amount,
        items: translatedItems, // Usamos los items traducidos
      },
    };

    // Llamar a tu servidor Express para enviar el correo

    return this.http
        .post(`${this.BASE_URL}/send-email`, data)
        .toPromise();
  }

  //Función para enviar email cde confirmación al usuario
  async sendEmailtoUser(amount: number) {
    const userData = this.checkUserData();
    console.log('userData emailService touser', userData);

    if (!userData.email || !userData.firstName) {
      return Promise.reject('Faltan datos del usuario.');
    }
    
    // Obtener items traducidos
    const translatedItems = await this.translateCartItems();
  
    const data = {
      email: userData.email,
      firstlastname: userData.firstLastName,
      firstName: userData.firstName,
      secondLastName: userData.secondLastName,
      orderDetails: {
        amount,
        items: translatedItems, // Usamos los items traducidos
      },
    };

    // Llamar a tu servidor Express para enviar el correo
    return this.http
        .post(`${this.BASE_URL}/send-email-user`, {
          data, 
          lang: this.lang
        })
        .toPromise();
  }
  
  // Nueva función para recuperar la contraseña
  recoverPassword(email: string, lang: string) {
    const data = { email, lang };
    
    console.log('Enviando solicitud para recuperar contraseña:', data);

    return this.http
      .post(`${this.BASE_URL}/recover-password`, data)
      .toPromise()
      .then(response => {
        console.log('Respuesta recibida:', response);
        return response;
      })
      .catch(error => {
        console.error('Error al enviar solicitud de recuperación de contraseña:', error);
        throw error;
      });
  }
}
