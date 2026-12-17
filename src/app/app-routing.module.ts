import { CatalogComponent } from './catalog/catalog.component';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainScreenComponent } from './main-screen/main-screen.component';
import { LoginComponent } from './login/login.component';
import { VelaDetailComponent } from './vela-detail/vela-detail.component';
import { CreateAccountComponent } from './create-account/create-account.component';
import { CartComponent } from './cart/cart.component';
import { CreateCandleComponent } from './create-candle/create-candle.component';
import { PaymentMethodComponent } from './payment-method/payment-method.component';
import { ShoppingFormComponent } from './shopping-form/shopping-form.component';
import { SuccessComponent } from './success/success.component';
import { CancelComponent } from './cancel/cancel.component';
import { SetPasswordComponent } from './set-password/set-password.component';
import { MainCandleComponent } from './main-candle/main-candle.component';
import { PersonalDataComponent } from './personal-data/personal-data.component';
import { HistorialComponent } from './historial/historial.component';


 
const routes: Routes = [
  { path: '', component: MainScreenComponent }, // Raíz
  { path: 'velas', component: MainCandleComponent }, // Ruta inicial velas 
  { path: 'velas-dulces', component: CatalogComponent, data: { category: 'velas-dulces' } }, 
  { path: 'velas-misticas', component: CatalogComponent, data: { category: 'velas-misticas' } },
  { path: 'velas-otras', component: CatalogComponent, data: { category: 'velas-otras' } },
  { path: 'velas-dulces/:id', component: VelaDetailComponent, data: { category: 'velas-dulces' } },
  { path: 'velas-misticas/:id', component: VelaDetailComponent, data: { category: 'velas-misticas' } },
  { path: 'velas-otras/:id', component: VelaDetailComponent, data: { category: 'velas-otras' } },
  { path: 'velas-navidad', component: CatalogComponent, data: { category: 'velas-navidad' } },
  { path: 'velas-navidad/:id', component: VelaDetailComponent, data: { category: 'velas-navidad' } },
  { path: 'velas-halloween', component: CatalogComponent, data: { category: 'velas-halloween' } },
  { path: 'velas-halloween/:id', component: VelaDetailComponent, data: { category: 'velas-halloween' } },
  { path: 'velas-sant-Jordi', component: CatalogComponent, data: { category: 'velas-sant-Jordi' } },
  { path: 'velas-sant-Jordi/:id', component: VelaDetailComponent, data: { category: 'velas-sant-Jordi' } },
  { path: 'login', component: LoginComponent },
  { path: 'personal-data', component: PersonalDataComponent },
  { path: 'historial', component: HistorialComponent },
  { path: 'create-account', component: CreateAccountComponent },
  { path: 'shopping-cart', component: CartComponent }, // Nueva ruta
  { path: 'create-candle', component: CreateCandleComponent }, // Nueva ruta
  { path: 'payment-method', component: PaymentMethodComponent }, // Ruta pago
  { path: 'shopping-form', component: ShoppingFormComponent }, // Ruta formulario para pago
  { path: 'success', component: SuccessComponent }, // Ruta pago conbfirmado
  { path: 'cancel', component: CancelComponent }, // Ruta pago cancelado
  { path: 'set-password', component: SetPasswordComponent }, // Ruta pago cancelado 

  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
