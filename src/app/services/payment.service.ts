import { Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { CartService } from './cart.service';
import { environment } from '../../environments/environment';
@Injectable({providedIn:'root'})
export class PaymentService {
  constructor(private cart: CartService, private auth: AngularFireAuth) {}
  async request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const user = await this.auth.currentUser;
    if (!user) throw Error('Inicia sesión');
    const token = await user.getIdToken();
    const response = await fetch(environment.apiUrl + path, {
      method, headers: {'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'},
      ...(body === undefined ? {} : {body: JSON.stringify(body)})
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw Error(error.error || 'Servicio no disponible');
    }
    return response.json();
  }
  async canCheckout() {
    try { return (await this.request<{authorized:boolean}>('/checkout-access')).authorized; }
    catch { return false; }
  }
  async createCheckoutSession(): Promise<{url:string|null; error?:string}> {
    try {
      const items = this.cart.getCartItems().map(({name,quantity})=>({name,quantity}));
      const session = await this.request<{url:string}>('/create-checkout-session','POST',{items});
      const url = new URL(session.url);
      if (url.protocol !== 'https:' || url.hostname !== 'checkout.stripe.com') throw Error('URL de pago no válida');
      return {url:url.href};
    } catch (error) { return {url:null,error:error instanceof Error?error.message:'Error de pago'}; }
  }
  async verifyPaymentStatus(sessionId: string): Promise<'paid'|'failed'> {
    return (await this.request<{status:'paid'|'failed'}>('/payment-status/'+encodeURIComponent(sessionId))).status;
  }
}
