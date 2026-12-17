import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { Candle, CatalogService } from '../services/catalog.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
@Component({selector: 'app-vela-detail', templateUrl: './vela-detail.component.html', styleUrls: ['./vela-detail.component.css'], standalone: false})
export class VelaDetailComponent {
  currentCandle?: Candle;
  fadeClass = 'fade-in';
  returnTo = '/velas';
  private router = inject(Router);
  private location = inject(Location);
  private route = inject(ActivatedRoute);
  private catalog = inject(CatalogService);
  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(params => {
      const category = this.route.snapshot.data['category'];
      this.returnTo = '/' + category;
      this.currentCandle = this.catalog.bySlug(category, params.get('id') || '');
      this.fadeClass = 'fade-in';
      if (!this.currentCandle) this.router.navigate([this.returnTo], {replaceUrl: true});
    });
  }
  goBack() { this.fadeClass = 'fade-out'; setTimeout(() => this.router.navigate([this.returnTo]), 1000); }
  goToHome() { this.fadeClass = 'fade-out'; setTimeout(() => this.location.back(), 1000); }
}
