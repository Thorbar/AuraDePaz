import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AngularFireFunctions } from '@angular/fire/compat/functions';
import { HttpClient } from '@angular/common/http';

export interface CartItem {
  name: string;
  price: number;
  quantity: number;
  image: string;
  selected: boolean; // Añadir la propiedad selected
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private cartItems: CartItem[] = []; // Especificamos el tipo explícitamente
  private cartCount = new BehaviorSubject<number>(0); // Contador de artículos

  cartCount$ = this.cartCount.asObservable(); // Observable para el contador de artículos
  cartItems$ = new BehaviorSubject<CartItem[]>(this.cartItems); // Observable para los artículos

  constructor(private fns: AngularFireFunctions, private http: HttpClient) {
    this.loadCartFromStorage(); // Cargar carrito desde localStorage al iniciar
  }
  //Buscamos si el carrito existe almacenado en local
  private loadCartFromStorage() {
    const storedCart = localStorage.getItem('cartItems');
    if (storedCart) {
      this.cartItems = JSON.parse(storedCart);
      this.cartItems$.next(this.cartItems);
      this.updateCartCount();
    }
  }

  private saveCartToStorage() {
    localStorage.setItem('cartItems', JSON.stringify(this.cartItems));
  }

  addToCart(candle: { name: string; price: number; image: string }) {
    const existingItem = this.cartItems.find(
      (item) => item.name === candle.name
    );

    if (existingItem) {
      existingItem.quantity += 1; // Aumenta la cantidad si ya está en el carrito
    } else {
      this.cartItems.push({
        name: candle.name,
        price: candle.price,
        quantity: 1,
        image: candle.image,
        selected: false,
      });
    }

    this.cartItems$.next(this.cartItems); // Emitir los cambios a través del observable
    this.updateCartCount(); // Actualiza el contador
    this.saveCartToStorage(); // Guardar en localStorage
  }

  updateQuantity(item: CartItem, quantity: number) {
    const index = this.cartItems.findIndex((i) => i.name === item.name);
    if (index !== -1) {
      this.cartItems[index].quantity = quantity; // Actualiza la cantidad
      this.cartItems$.next(this.cartItems); // Emitir los cambios
      this.updateCartCount(); // Actualiza el contador
      this.saveCartToStorage(); // Guardar en localStorage
    }
  }

  // Método para actualizar el contador de artículos
  updateCartCount() {
    const count = this.cartItems.reduce((acc, item) => acc + item.quantity, 0);
    this.cartCount.next(count);
  }

  toggleSelection(itemName: string): void {
    const item = this.cartItems.find((i) => i.name === itemName);
    if (item) {
      item.selected = !item.selected;
      this.cartItems$.next(this.cartItems); // Actualiza el observable
    }
  }

  removeSelectedItems() {
    this.cartItems = this.cartItems.filter((item) => !item.selected);
    this.cartItems$.next(this.cartItems); // Actualiza el observable después de la eliminación
    this.cartCount.next(this.cartItems.length); // Actualiza el contador
    this.updateCartCount();
    this.saveCartToStorage(); // Guardar en localStorage
  }

  removeItem(itemToRemove: CartItem) {
    this.cartItems = this.cartItems.filter(
      (item) => item.name !== itemToRemove.name
    );
    this.cartItems$.next(this.cartItems);
    this.updateCartCount();
    this.saveCartToStorage(); // Guardar en localStorage
  }

  clearCart() {
    this.cartItems = [];
    this.cartItems$.next(this.cartItems);
    this.updateCartCount();
    localStorage.removeItem('cartItems'); // Limpiar localStorage
  }

  get totalWithShipping(): number {
    const totalItems = this.cartItems.reduce(
      (acc, item) => acc + item.quantity * item.price,
      0
    );
    const shipping = 5; // Gastos de envío fijos
    return totalItems + shipping;
  }

  // Método para obtener los artículos del carrito
  getCartItems() {    
    return JSON.parse(sessionStorage.getItem('cart') || '[]');
  }

  //Funcion para enviar email con los datos del usuario que ha comprado
  sendUserEmail(amount: number) {
    const userData = JSON.parse(sessionStorage.getItem('userData') || '{}');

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
      secondLastName: userData.secondLastName,
      orderDetails: {
        amount,
        items: orderItems, // Asegúrate de tener esta función
      },
    };

    // Llamar a tu servidor Express para enviar el correo
    return this.http
      .post('http://localhost:3000/send-email', data)  // URL del local, para pruebas 
      //.post('https://auradepaz.onrender.com/send-email', data)  // URL del render
      .toPromise();
  }

}
