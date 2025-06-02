import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { VelasComponent } from './velas-dulces/velas.component';
import { AppRoutingModule } from './app-routing.module';
import { MainScreenComponent } from './main-screen/main-screen.component';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { FormsModule } from '@angular/forms';
import { VelaDetailComponent } from './vela-detail/vela-detail.component';
import { CreateAccountComponent } from './create-account/create-account.component';
import { FirestoreService } from './services/firestore.service';
import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireAuthModule } from '@angular/fire/compat/auth';
import { AngularFirestoreModule } from '@angular/fire/compat/firestore';
import { AlertComponent } from './alert/alert.component';
import { CartComponent } from './cart/cart.component';
import { CreateCandleComponent } from './create-candle/create-candle.component';
import { ShoppingFormComponent } from './shopping-form/shopping-form.component';
import { PaymentMethodComponent } from './payment-method/payment-method.component';
import { SuccessComponent } from './success/success.component';
import { CancelComponent } from './cancel/cancel.component';
import { environment } from '../environments/environment';
import { SetPasswordComponent } from './set-password/set-password.component';
import { ReactiveFormsModule } from '@angular/forms';
import { MainCandleComponent } from './main-candle/main-candle.component';
import { VelasResinaComponent } from './velas-mistica/velas-resina.component';
import { VelasOtrasComponent } from './velas-otras/velas-otras.component';
import { VelasNavidadComponent } from './velas-navidad/velas-navidad.component';
import { VelasHalloweenComponent } from './velas-halloween/velas-halloween.component';
import { VelasSantJordiComponent } from './velas-sant-jordi/velas-sant-jordi.component';
import { CommonModule } from '@angular/common';
import { PersonalDataComponent } from './personal-data/personal-data.component';
import { HistorialComponent } from './historial/historial.component';


// Función para cargar los archivos de traducción
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

@NgModule({
  declarations: [
    AppComponent,
    VelasComponent,
    MainScreenComponent,
    LoginComponent,
    RegisterComponent,
    VelaDetailComponent,
    CreateAccountComponent,
    AlertComponent,
    CartComponent,
    CreateCandleComponent,
    ShoppingFormComponent,
    PaymentMethodComponent,
    SuccessComponent,
    CancelComponent,
    SetPasswordComponent,
    MainCandleComponent,
    VelasResinaComponent,
    VelasOtrasComponent,
    VelasNavidadComponent,
    VelasHalloweenComponent,
    VelasSantJordiComponent,
    PersonalDataComponent,
    HistorialComponent    
  ],
  imports: [
    BrowserModule,
    CommonModule,
    FormsModule,
    HttpClientModule, // Necesario para cargar las traducciones desde JSONAngularFirestoreModule
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient],
      },
    }),
    AppRoutingModule,
    AngularFireModule.initializeApp(environment.firebaseConfig),
    AngularFirestoreModule,
    AngularFireAuthModule,
    ReactiveFormsModule 
  ],
  providers: [FirestoreService],
  bootstrap: [AppComponent],
})
export class AppModule {}
