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
  weight: number;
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

  addToCart(candle: { name: string; price: number; image: string; weight: number }) {
    const existingItem = this.cartItems.find(
      (item) => item.name === candle.name
    );

    if (existingItem) {
      console.log(1);
      existingItem.quantity += 1; // Aumenta la cantidad si ya está en el carrito
    } else {
      console.log(2);
      this.cartItems.push({
        name: candle.name,
        price: candle.price,
        quantity: 1,
        image: candle.image,
        selected: false,
        weight: candle.weight,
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

    const totalWeight = this.cartItems.reduce(
      (total, item) => total + item.weight * item.quantity,
      0
    );

  // Calculamos envío: 5 € por cada 2000g
  const shipping = Math.ceil(totalWeight / 2000) * 5;

  return totalItems + shipping;
}

//Para pasarle los datos al historial del cleinte
getCartItemsFromStorage(): CartItem[] {
  return this.cartItems;
}


  // Método para obtener los artículos del carrito
  getCartItems() {    
    return JSON.parse(sessionStorage.getItem('cart') || '[]');
  }
}
