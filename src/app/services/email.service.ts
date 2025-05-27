import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CartItem } from './cart.service'; // Asegúrate de que la ruta sea correcta


@Injectable({
  providedIn: 'root',
})
export class EmailService {
  lang = localStorage.getItem('selectedLanguage') || 'es';
  constructor(
    private http: HttpClient,
  ) {}

   
  checkUserData(): any | null {
  let userData = JSON.parse(sessionStorage.getItem('userData') || 'null');
  if (!userData) {
    userData = JSON.parse(localStorage.getItem('userData') || 'null');
  }
  return userData;
  }

  //Funcion para enviar email a soporte con los datos del usuario
  sendUserEmail(amount: number) {
    
    //const userData = JSON.parse(sessionStorage.getItem('userData') || '{}');

    const userData = this.checkUserData();
    console.log('userData emailService', userData);


    if (!userData.email || !userData.firstName) {
      return Promise.reject('Faltan datos del usuario.');
    }
    const cartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
    const orderItems = cartItems.map((item: CartItem) => `${item.name}: ${item.quantity} unidad(es)`)
  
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
        items: orderItems, // Asegúrate de tener esta función
      },
    };

    // Llamar a tu servidor Express para enviar el correo
    return this.http
        .post('http://localhost:3000/send-email', data
        )  // URL del local, para pruebas 
      //.post('https://auradepaz.onrender.com/send-email', data)  // URL del render
      .toPromise();
  }

  //Funcion para enviar email cde confirmación al usuario
  sendEmailtoUser(amount: number) {
    //const userData = JSON.parse(sessionStorage.getItem('userData') || '{}');

    const userData = this.checkUserData();
    console.log('userData emailService touser', userData);

    if (!userData.email || !userData.firstName) {
      return Promise.reject('Faltan datos del usuario.');
    }
    const cartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
    const orderItems = cartItems.map((item: CartItem) => `${item.name}: ${item.quantity} unidad(es)`)
  
    const data = {
      email: userData.email,
      firstlastname: userData.firstLastName,
      firstName: userData.firstName,
      secondLastName: userData.secondLastName,
      orderDetails: {
        amount,
        items: orderItems, // Asegúrate de tener esta función
      },
    };

    // Llamar a tu servidor Express para enviar el correo
    return this.http
        .post('http://localhost:3000/send-email-user', {
          data, 
          lang: this.lang
        })  // URL del local, para pruebas 
      //.post('https://auradepaz.onrender.com/send-email', data)  // URL del render
      .toPromise();
  }
  
  // Nueva función para recuperar la contraseña
  recoverPassword(email: string, lang: string) {
    const data = { email, lang };
    
    console.log('Enviando solicitud para recuperar contraseña:', data);


    // Enviar solicitud al servidor para enviar el correo de recuperación
    return this.http
      .post('http://localhost:3000/recover-password', data)  // URL del local, para pruebas 
      //.post('https://auradepaz.onrender.com/recover-password', data)  // URL del render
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
