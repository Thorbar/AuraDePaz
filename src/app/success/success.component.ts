import { Component, ViewChild, AfterViewInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CartService } from '../services/cart.service';
import { PaymentService } from '../services/payment.service';
import { TranslateService } from '@ngx-translate/core';
import { AlertComponent } from '../alert/alert.component';
@Component({selector:'app-success',templateUrl:'./success.component.html',standalone:false,styleUrls:['./success.component.css']})
export class SuccessComponent implements AfterViewInit {
  @ViewChild(AlertComponent) alertComponent!: AlertComponent;
  fadeClass = 'fade-in';
  constructor(private route:ActivatedRoute,private router:Router,private payment:PaymentService,private cart:CartService,private translate:TranslateService) {}
  async ngAfterViewInit() {
    try {
      const sessionId = this.route.snapshot.queryParamMap.get('session_id');
      if (sessionId && await this.payment.verifyPaymentStatus(sessionId) === 'paid') {
        this.cart.clearCart();
        this.alertComponent.showAlerts(this.translate.instant('COMPRA_REALIZADA'),'info');
        setTimeout(()=>this.router.navigate(['/']),3000);
        return;
      }
    } catch {}
    this.alertComponent.showAlerts(this.translate.instant('PAYMENT_NOT_VERIFIED'),'warning');
    setTimeout(()=>this.router.navigate(['/shopping-cart']),3500);
  }
}
