import { Injectable, ViewChild,  } from '@angular/core';
import { CartService } from './cart.service';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { stripeVariable } from '../../environments/stripeVariable';
import { EmailService } from './email.service';
import { AlertComponent } from '../alert/alert.component';
import { TranslateService } from '@ngx-translate/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';


@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private stripe!: Stripe | null;
  private stripePublicKey = stripeVariable.stripePublicKey;
  private BASE_URL: string;

  

  @ViewChild(AlertComponent) alertComponent!: AlertComponent;

  constructor(
    private emailService: EmailService,
    private cartService: CartService,
    private firestore: AngularFirestore,
    private translate: TranslateService
  ) {
    this.BASE_URL = window.location.hostname === 'localhost'
      ? 'http://localhost:3000'
      : 'https://auradepaz.onrender.com';
    
    this.initStripe();
  }

  async initStripe() {
    this.stripe = await loadStripe(this.stripePublicKey);
  }
 
  checkUserData(): any | null {
  let userData = JSON.parse(sessionStorage.getItem('userData') || 'null');
  console.log('miuser', userData);
  if (!userData) {
    userData = JSON.parse(localStorage.getItem('userData') || 'null');
      console.log('miuserLocal', userData);
    userData = {
      firstName: 'David',
      firstLastName: 'Ribé',
      secondLastName: 'Castillo',
      address: 'Ramón Soler',
      number: '1a',
      floor: '1',
      city: 'VIC',
      province: 'Barcelona',
      postal_code: '08500',
      country: 'españa',
      phoneNumber: 621211230,
      email: 'davidribe86@gmail.com',
      username: 'Thorbar',
      aacc: 'asda'
    };
      console.log('miuserLocalaFuego', userData);
  }
  return userData;
  }

async createCheckoutSession(): Promise<{ sessionId: string | null, error?: string }> {
  const userData = this.checkUserData();

  if (!userData) {
    return { sessionId: null, error: 'No se encontraron datos del usuario.' };
  }
  
  console.log('userData', userData);
  const data = { country: userData.country };

  // Validar país
  if (!userData.country || !['España', 'españa', 'Espanya', 'espanya', 
                             'Cataluña', 'cataluña', 'Catalunya', 'catalunya'].includes(userData.country)) {
    return { sessionId: null, error: 'Solo se permite compra desde España o Cataluña.' };
  }

  try {
    //const response = await fetch('http://localhost:3000/create-checkout-session', {
    //const response = await fetch('https://auradepaz.onrender.com/create-checkout-session', {
    const response = await fetch(`${this.BASE_URL}/create-checkout-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: this.cartService.totalWithShipping.toFixed(2),
        data
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      return { sessionId: null, error: error.error || 'Error en el servidor de pago' };
    }

    const session = await response.json();
    return { sessionId: session?.id || null };
  } catch (error) {
    console.error('Error creando la sesión de pago:', error);
    return { sessionId: null, error: 'No se pudo conectar con el servidor de pago.' };
  }
}

async verifyPaymentStatus(sessionId: string): Promise<'paid' | 'failed'> {
  //const response = await fetch(`http://localhost:3000/payment-status/${sessionId}`);
  //const response = await fetch(`https://auradepaz.onrender/payment-status/${sessionId}`);
  const response = await fetch(`${this.BASE_URL}/payment-status/${sessionId}`);
  const result = await response.json();
  console.log('result', result);
  return result.status === 'paid' ? 'paid' : 'failed';
}


async guardarHistorialDeCompra() {
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');
  const cartItems = this.cartService.getCartItemsFromStorage();

  const total = cartItems.reduce((acc: number, item: any) => acc + item.price * item.quantity, 0);

  // Fecha actual formateada
  const now = new Date();
  const offset = 2; // Horario de verano español
  const localDate = new Date(now.getTime() + offset * 60 * 60 * 1000);
  /*const formattedDate = `${localDate.getDate().toString().padStart(2, '0')}-${(localDate.getMonth() + 1)
    .toString()
    .padStart(2, '0')}-${localDate.getFullYear()} ${localDate
    .getHours()
    .toString()
    .padStart(2, '0')}:${localDate.getMinutes().toString().padStart(2, '0')}`;*/
now.setHours(now.getHours() + (now.getTimezoneOffset() / -60)); // Ajuste manual

const formattedDate = now.toLocaleString('es-ES', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false
}).replace(',', '');

  // Traducir los nombres
  const translatedItems = await Promise.all(
    cartItems.map(async (item: any) => ({
      name: await this.translate.get(item.name).toPromise(),
      quantity: item.quantity,
      price: item.price,
    }))
  );

  const orderData = {
    username: userData.username || 'usuario',
    email: userData.email || 'sin_email',
    items: translatedItems,
    totalPrice: total.toFixed(2),
    date: formattedDate,
  };

  //const response = await fetch(`http:/
  // Enviar al backend local
  //fetch('http://localhost:3000/save-order', {
  fetch(`${this.BASE_URL}/save-order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData),
  })
    .then((res) => {
      if (!res.ok) throw new Error('Error al guardar el pedido en el backend');
      console.log('Pedido guardado correctamente en backend');
    })
    .catch((err) => console.error(err));

  
  // Si prefieres subir a Firestore en lugar de al backend local
  /*
  this.firestore.collection('orders-history', ref => 
  ref.where('uid', '==', currentUid)  ).add(orderData)
    .then(() => console.log('Pedido guardado en Firestore correctamente'))
    .catch((err) => console.error('Error al guardar en Firestore', err));
  */
}

  async redirectToCheckout(sessionId: string) {
    if (this.stripe) {
      await this.stripe.redirectToCheckout({ sessionId });
    }
  }

  sendEmail(payerName: string) {
    const userData = this.checkUserData();
    const amount = this.cartService.totalWithShipping.toFixed(2);

    if (!userData || !userData.email || !userData.firstName) {
      console.error("❌ Faltan datos del usuario para enviar emails");
      return;
    }

    console.log('✅ Enviando emails con datos:', userData);

    // Email a soporte
    this.emailService.sendUserEmail(parseFloat(amount))
      .then(() => console.log('📩 Correo a soporte enviado'))
      .catch((error) => console.error('❌ Error al enviar a soporte:', error));

    // Email al usuario
    this.emailService.sendEmailtoUser(parseFloat(amount))
      .then(() => console.log('📩 Email al cliente enviado con éxito'))
      .catch((error) => console.error('❌ Error enviando al cliente:', error));
  }
}
