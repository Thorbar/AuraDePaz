// email.js
const axios = require('axios');

class EmailService {
  constructor() {
    this.lang = 'es'; // Puedes hacer que esto venga dinámico si quieres
  }

  // Simula la obtención de datos que en Angular venían de sessionStorage y localStorage
  // Aquí debes adaptar esto para que reciba los datos de usuario y carrito desde quien llame estas funciones
  _prepareUserEmailData(userData, cartItems, amount) {
    const orderItems = cartItems.map(item => `${item.name}: ${item.quantity} unidad(es)`);
    return {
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
      secondLastName: userData.secondLastName,
      orderDetails: {
        amount,
        items: orderItems,
      },
    };
  }

  _prepareEmailToUserData(userData, cartItems, amount) {
    const orderItems = cartItems.map(item => `${item.name}: ${item.quantity} unidad(es)`);
    return {
      email: userData.email,
      firstlastname: userData.firstLastName,
      firstName: userData.firstName,
      secondLastName: userData.secondLastName,
      orderDetails: {
        amount,
        items: orderItems,
      },
    };
  }

  async sendUserEmail(userData, cartItems, amount) {
    if (!userData.email || !userData.firstName) {
      throw new Error('Faltan datos del usuario.');
    }
    const data = this._prepareUserEmailData(userData, cartItems, amount);
    try {
      const response = await axios.post('http://localhost:3000/send-email-user', {
        data,
        lang: this.lang,
      });
      return response.data;
    } catch (error) {
      console.error('Error en sendUserEmail:', error.message || error);
      throw error;
    }
  }

  async sendEmailtoUser(userData, cartItems, amount) {
    if (!userData.email || !userData.firstName) {
      throw new Error('Faltan datos del usuario.');
    }
    const data = this._prepareEmailToUserData(userData, cartItems, amount);
    try {
      const response = await axios.post('http://localhost:3000/send-email-user', {
        data,
        lang: this.lang,
      });
      return response.data;
    } catch (error) {
      console.error('Error en sendEmailtoUser:', error.message || error);
      throw error;
    }
  }

  async recoverPassword(email, lang = 'es') {
    const data = { email, lang };
    try {
      const response = await axios.post('http://localhost:3000/recover-password', data);
      return response.data;
    } catch (error) {
      console.error('Error en recoverPassword:', error.message || error);
      throw error;
    }
  }
}

module.exports = EmailService;
