import { AfterViewInit, Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { PaymentService } from '../services/payment.service';
import { AlertComponent } from '../alert/alert.component';
import { TranslateService } from '@ngx-translate/core';
@Component({selector:'app-payment-method',templateUrl:'./payment-method.component.html',standalone:false,styleUrls:['./payment-method.component.css']})
export class PaymentMethodComponent implements AfterViewInit {
  fadeClass = 'fade-in';
  loading = false;
  authorized = false;
  readyToRender = false;
  @ViewChild(AlertComponent) alertComponent!: AlertComponent;
  constructor(private router:Router,private translate:TranslateService,private payment:PaymentService) {}
  async ngAfterViewInit() {
    this.authorized = await this.payment.canCheckout();
    this.readyToRender = true;
  }
  async handleCheckout() {
    if (this.loading || !this.authorized) return;
    this.loading = true;
    const {url,error} = await this.payment.createCheckoutSession();
    this.loading = false;
    if (url) window.location.assign(url);
    else this.alertComponent.showAlerts(error || this.translate.instant('ERRORPAGO'),'warning');
  }
  goToHome() { this.fadeClass='fade-out'; setTimeout(()=>this.router.navigate(['/']),1000); }
  goBack() { this.router.navigate(['/shopping-cart']); }
}
