import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CartService } from '../services/cart.service';
import { Candle, CatalogService } from '../services/catalog.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
@Component({selector: 'app-catalog', standalone: false, templateUrl: './catalog.component.html', styleUrl: './catalog.component.css'})
export class CatalogComponent implements OnInit {
  fadeClass = 'fade-in';
  candles: Candle[] = [];
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private catalog = inject(CatalogService);
  private cart = inject(CartService);
  constructor() {
    this.route.data.pipe(takeUntilDestroyed()).subscribe(data => {
      this.candles = this.catalog.byCategory(data['category']);
      this.fadeClass = 'fade-in';
    });
  }
  ngOnInit() {}
  addToCart(candle: Candle) { this.cart.addToCart(candle); }
  goToVelaDetail(candle: Candle) { this.router.navigate(['/', candle.category, candle.slug]); }
  goToHome() {
    this.fadeClass = 'fade-out';
    setTimeout(() => this.router.navigate(['/']), 1000);
  }
}
