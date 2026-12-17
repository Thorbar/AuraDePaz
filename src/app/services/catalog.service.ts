import { Injectable } from '@angular/core';
import data from '../../assets/catalog.json';
export interface Candle {
  name: string; slug: string; price: number; weight: number;
  available: boolean; image: string; descriptionKey: string; category: string;
}
export const CATALOG: readonly Candle[] = data;
@Injectable({ providedIn: 'root' })
export class CatalogService {
  byCategory(category: string): Candle[] { return CATALOG.filter(c => c.category === category); }
  bySlug(category: string, slug: string): Candle | undefined {
    return CATALOG.find(c => c.category === category && c.slug === slug);
  }
  byName(name: string): Candle | undefined { return CATALOG.find(c => c.name === name); }
}
