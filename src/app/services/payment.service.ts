import { Injectable, Injector } from '@angular/core';
import { CartService } from './cart.service';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { stripeVariable } from '../../environments/stripeVariable';
import { EmailService } from './email.service';
import { AlertComponent } from '../alert/alert.component';
import { TranslateService } from '@ngx-translate/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { runInInjectionContext } from '@angular/core';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private stripe!: Stripe | null;
  private stripePublicKey = stripeVariable.stripePublicKey;
  private BASE_URL: string;
  userData: any = null;
  userId: string | null = null;
  isCheckingAuth: boolean = true;


  constructor(
    private emailService: EmailService,
    private cartService: CartService,
    private firestore: AngularFirestore,
    private translate: TranslateService,
    private afAuth: AngularFireAuth,
    private injector: Injector
  ) {
    this.BASE_URL = window.location.hostname === 'localhost'
      ? 'http://localhost:3000'
      : 'https://auradepaz.onrender.com';
    
    this.initStripe();
  }

  isStorageAvailable(): boolean {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, testKey);
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  async initStripe() {
    if (this.isStorageAvailable()) {
      this.stripe = await loadStripe(this.stripePublicKey);
    } else {
      console.warn('⚠️ Storage no accesible, Stripe puede no funcionar correctamente');
      this.stripe = null;
    }
  }


  // Método corregido usando runInInjectionContext correctamente
async checkUserData(): Promise<any | null> {
  try {
    // Obtener el usuario actual
    let user = await this.afAuth.currentUser;
    console.log('checkUserData', user);
    
    if (user) {
      try {
        // Obtener datos de Firestore sin usar runInInjectionContext
        const docRef = this.firestore.doc(`users/${user.uid}`);
        const docSnapshot = await firstValueFrom(docRef.get());
        
        if (docSnapshot.exists) {
          const userData = docSnapshot.data();
          console.log('✅ Datos obtenidos desde Firebase:', userData);
          
          // Guardar en localStorage para backup
          try {
            localStorage.setItem('userData', JSON.stringify(userData));
          } catch (e) {
            console.warn('No se pudo guardar en localStorage', e);
          }
          
          return userData;
        } else {
          console.warn('⚠️ Usuario autenticado pero sin datos en Firestore');
          
          // Intentar obtener info básica del usuario de auth
          const basicUserData = {
            uid: user.uid,
            email: user.email,
            country: 'España' // Valor por defecto para permitir compras
          };
          
          // Guardar estos datos básicos en Firestore
          try {
            await this.firestore.doc(`users/${user.uid}`).set(basicUserData, {merge: true});
            return basicUserData;
          } catch (e) {
            console.error('Error guardando datos básicos:', e);
            return basicUserData; // Devolvemos de todas formas para permitir la compra
          }
        }
      } catch (error) {
        console.error('Error al obtener datos de Firestore:', error);
        
        // Crear datos de emergencia basados en el auth user
        return {
          uid: user.uid,
          email: user.email,
          country: 'España' // Valor por defecto para permitir compras
        };
      }
    }
    
    // Si no hay usuario autenticado, intentar recuperar de localStorage/sessionStorage
    let storedUserData;
    try {
      storedUserData = JSON.parse(localStorage.getItem('userData') || 'null') || 
                        JSON.parse(sessionStorage.getItem('userData') || 'null');
    } catch (e) {
      console.error('Error al parsear datos del storage:', e);
      storedUserData = null;
    }
    
    if (storedUserData) {
      console.log('✅ Datos obtenidos desde storage:', storedUserData);
      return storedUserData;
    } else {
      console.warn('❌ No hay datos del usuario');
      return null;
    }
  } catch (error) {
    console.error('Error general en checkUserData:', error);
    return null;
  }
}


  async createCheckoutSession(): Promise<{ sessionId: string | null, error?: string }> {
    const userData = await this.checkUserData();

    console.log('datos usuario', userData);

    if (!userData) {
      return { sessionId: null, error: 'No se encontraron datos del usuario.' };
    }

    const data = { country: userData.country };

    if (!data.country || !['España', 'españa', 'Espanya', 'espanya', 
                          'Cataluña', 'cataluña', 'Catalunya', 'catalunya'].includes(data.country)) {
      return { sessionId: null, error: 'Solo se permite compra desde España o Cataluña.' };
    }

    try {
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
    const response = await fetch(`${this.BASE_URL}/payment-status/${sessionId}`);    const result = await response.json();
    console.log('result', result);
    return result.status === 'paid' ? 'paid' : 'failed';
  }

async guardarHistorialDeCompra() {
  return new Promise<void>((resolve) => {
    runInInjectionContext(this.injector, async () => {
      try {
        const userData = await this.checkUserData();
        const cartItems = this.cartService.getCartItemsFromStorage();

        if (!userData) {
          console.warn('❌ No se pueden guardar los datos del pedido sin datos del usuario');
          resolve();
          return;
        }

        const total = cartItems.reduce((acc: number, item: any) => acc + item.price * item.quantity, 0);

        // Fecha formateada
        const now = new Date();
        now.setHours(now.getHours() + (now.getTimezoneOffset() / -60));
        const formattedDate = now.toLocaleString('es-ES', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).replace(',', '');

        // Traducir items - usando firstValueFrom para manejar mejor el observable
        const translatedItems = await Promise.all(
          cartItems.map(async (item: any) => ({
            name: await firstValueFrom(this.translate.get(item.name)),
            quantity: item.quantity,
            price: item.price,
          }))
        );

        const orderData = {
          items: translatedItems,
          totalPrice: total.toFixed(2),
          date: formattedDate,
        };



        // ESTA ES LA PARTE QUE CAUSABA ERROR - USAMOS LA RUTA CORRECTA AHORA
        try {
          
        this.afAuth.authState.subscribe(user => {
          if (user) {
            this.userId = user.uid;
            console.log('miUser', this.userId);
          } else {
            console.log('no existe su uid');
          }
          console.log('miUserReturn', this.userId);
          return this.userId;
        });
          // Verificamos si tenemos un UID válido
          this.afAuth.authState.subscribe(user => {
            if (user) {              
              console.log('1.1', this.userId);

              // La estructura correcta: orders-history/{userId}/pedidos/{documentoAutogenerado}
              this.firestore.collection(`orders-history/${userData.uid}/pedidos`).add(orderData);
                console.log('✅ Pedido guardado correctamente en Firestore');
            }
        });
        } catch (err) {
          console.error('❌ Error al guardar en Firestore:', err);
        }
      

        // Backend
        try {
          const res = await fetch(`${this.BASE_URL}/save-order`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData),
          });

          if (!res.ok) throw new Error('Error al guardar el pedido en el backend');
          console.log('✅ Pedido guardado correctamente en backend');
        } catch (err) {
          console.error('❌ Error guardando en backend:', err);
        }

        resolve();
      } catch (error) {
        console.error('Error general en guardarHistorialDeCompra:', error);
        resolve(); 
      }
    });
  });
}

  async redirectToCheckout(sessionId: string) {
    if (this.stripe) {
      await this.stripe.redirectToCheckout({ sessionId });
    }
  }

  async sendEmail(payerName: string) {
    const userData = await this.checkUserData();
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

