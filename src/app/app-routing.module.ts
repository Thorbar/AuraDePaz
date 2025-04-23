import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VelasComponent } from './velas-dulces/velas.component';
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
import { VelasResinaComponent } from './velas-resina/velas-resina.component';

 
const routes: Routes = [
  { path: '', component: MainScreenComponent }, // Raíz
  { path: 'velas-dulces', component: VelasComponent }, 
  { path: 'velas-resina', component: VelasResinaComponent },
  { path: 'velas', component: MainCandleComponent }, // Ruta inicial velas 
  { path: 'login', component: LoginComponent },
  { path: 'velas/:id', component: VelaDetailComponent }, // Ruta para los detalles de cada vela
  { path: 'create-account', component: CreateAccountComponent },
  { path: 'shopping-cart', component: CartComponent }, // Nueva ruta
  { path: 'create-candle', component: CreateCandleComponent }, // Nueva ruta
  { path: 'payment-method', component: PaymentMethodComponent }, // Ruta pago
  { path: 'shopping-form', component: ShoppingFormComponent }, // Ruta formulario para pago
  { path: 'success', component: SuccessComponent }, // Ruta pago conbfirmado
  { path: 'cancel', component: CancelComponent }, // Ruta pago cancelado
  { path: 'set-password', component: SetPasswordComponent }, // Ruta pago cancelado 

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
