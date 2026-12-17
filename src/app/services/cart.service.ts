import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { CATALOG } from './catalog.service';
export interface CartItem {
  name: string; price: number; quantity: number; image: string; selected: boolean; weight: number;
}
@Injectable({providedIn: 'root'})
export class CartService {
  private items = new BehaviorSubject<CartItem[]>(this.load());
  readonly cartItems$ = this.items.asObservable();
  readonly cartCount$ = this.cartItems$.pipe(map(items => items.reduce((n, item) => n + item.quantity, 0)));
  private load(): CartItem[] {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem('cartItems') || '[]');
      if (!Array.isArray(stored)) return [];
      const quantities = new Map<string, number>();
      for (const item of stored) {
        if (item && typeof item.name === 'string' && Number.isInteger(item.quantity) && item.quantity > 0) {
          quantities.set(item.name, Math.min(99, (quantities.get(item.name) || 0) + item.quantity));
        }
      }
      return CATALOG.filter(p => p.available && quantities.has(p.name)).map(p => ({
        name: p.name, image: p.image, price: p.price, weight: p.weight, quantity: quantities.get(p.name)!, selected: false
      }));
    } catch { return []; }
  }
  private commit(items: CartItem[]) {
    this.items.next(items);
    try { localStorage.setItem('cartItems', JSON.stringify(items)); } catch {}
  }
  addToCart(candle: {name: string; price: number; image: string; weight: number}) {
    const product = CATALOG.find(p => p.name === candle.name);
    if (!product || !product.available) return;
    const existing = this.items.value.find(p => p.name === candle.name);
    if (existing) this.updateQuantity(existing, existing.quantity + 1);
    else this.commit([...this.items.value, {name: product.name, price: product.price, image: product.image, weight: product.weight, quantity: 1, selected: false}]);
  }
  updateQuantity(item: CartItem, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return;
    this.commit(this.items.value.map(p => p.name === item.name ? {...p, quantity} : p));
  }
  toggleSelection(name: string) { this.commit(this.items.value.map(p => p.name === name ? {...p, selected: !p.selected} : p)); }
  removeSelectedItems() { this.commit(this.items.value.filter(p => !p.selected)); }
  removeItem(item: CartItem) { this.commit(this.items.value.filter(p => p.name !== item.name)); }
  clearCart() { this.commit([]); }
  get shippingCost(): number { return Math.ceil(this.items.value.reduce((n,p) => n + p.weight * p.quantity, 0) / 2000) * 5; }
  get totalWithShipping(): number { return (this.items.value.reduce((n,p) => n + Math.round(p.price * 100) * p.quantity, 0) + this.shippingCost * 100) / 100; }
  getCartItems(): CartItem[] { return this.items.value.map(p => ({...p})); }
  getCartItemsFromStorage(): CartItem[] { return this.getCartItems(); }
}
