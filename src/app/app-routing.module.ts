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
import { VelasResinaComponent } from './velas-mistica/velas-resina.component';
import { VelasOtrasComponent } from './velas-otras/velas-otras.component';
import { VelasNavidadComponent } from './velas-navidad/velas-navidad.component';
import { VelasHalloweenComponent } from './velas-halloween/velas-halloween.component';
import { VelasSantJordiComponent } from './velas-sant-jordi/velas-sant-jordi.component';
import { PersonalDataComponent } from './personal-data/personal-data.component';
import { HistorialComponent } from './historial/historial.component';


 
const routes: Routes = [
  { path: '', component: MainScreenComponent }, // Raíz
  { path: 'velas', component: MainCandleComponent }, // Ruta inicial velas 
  { path: 'velas-dulces', component: VelasComponent }, 
  { path: 'velas-misticas', component: VelasResinaComponent },
  { path: 'velas-otras', component: VelasOtrasComponent },
  { path: 'velas-dulces/:id', component: VelaDetailComponent },
  { path: 'velas-misticas/:id', component: VelaDetailComponent },
  { path: 'velas-otras/:id', component: VelaDetailComponent },
  { path: 'velas-navidad', component: VelasNavidadComponent },
  { path: 'velas-navidad/:id', component: VelaDetailComponent },
  { path: 'velas-halloween', component: VelasHalloweenComponent },
  { path: 'velas-halloween/:id', component: VelaDetailComponent },
  { path: 'velas-sant-Jordi', component: VelasSantJordiComponent },
  { path: 'velas-sant-Jordi/:id', component: VelaDetailComponent },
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

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
