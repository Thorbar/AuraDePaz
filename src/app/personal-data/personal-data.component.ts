import { Component, OnInit, ViewChild, Injector } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { TranslateService } from "@ngx-translate/core";
import { AlertComponent } from "../alert/alert.component";
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { runInInjectionContext } from '@angular/core';

@Component({
  selector: 'app-personal-data',
  standalone: false,
  templateUrl: './personal-data.component.html',
  styleUrl: './personal-data.component.css'
})
export class PersonalDataComponent implements OnInit {
    fadeClass = 'fade-in';
    userData: any = null;
    userId: string | null = null;
    isCheckingAuth: boolean = true; // Nueva bandera
    isLoadingData: boolean = true;

  @ViewChild(AlertComponent) alertComponent!: AlertComponent;

  constructor(
    private firestore: AngularFirestore,
    private afAuth: AngularFireAuth,
    private translate: TranslateService,
    private router: Router,
    private http: HttpClient,
    private injector: Injector
  ) {}

  ngOnInit(): void {
  this.afAuth.authState.subscribe(user => {
    this.isCheckingAuth = false;

    if (user) {
      this.userId = user.uid;
          console.log('miUser', this.userId);
      this.getUserData(user.uid);
    } else {
      this.tryAutomaticLogin();
    }
  });
}

/*
  ngOnInit(): void {
    // Usar el método recomendado con currentUser para mayor consistencia
    runInInjectionContext(this.injector, async () => {
      try {
        const user = await this.afAuth.currentUser;
        console.log('user', user);
        
        if (user) {
          this.userId = user.uid;
          this.getUserData(user.uid);
        } else {
          // Si no hay usuario autenticado, intentamos autenticar con credenciales guardadas
          this.tryAutomaticLogin();
        }
      } catch (error) {
        console.error('Error al obtener usuario actual:', error);
        this.showMessage('Error al verificar tu sesión', 'error');
      } finally {
      this.isCheckingAuth = false; // Finalizamos chequeo
    }
    });
  }
  */
  // Intenta iniciar sesión automáticamente si hay credenciales guardadas
  tryAutomaticLogin() {
    // Intenta recuperar email y password (si los tienes guardados de forma segura)
    const email = sessionStorage.getItem('userEmail') || localStorage.getItem('userEmail');
    const password = sessionStorage.getItem('userPassword') || localStorage.getItem('userPassword');
    
    if (!email || !password) {
      //this.isLoading = true; // Mostrar el spinner
      console.warn('No hay credenciales almacenadas para auto-login');
     // this.showMessage('Necesitas iniciar sesión para ver tus datos', 'warning');
      setTimeout(() => {
      //this.isLoading = false;
      this.isCheckingAuth = false; // Finaliza el chequeo      
      this.router.navigate(['/']);
      }, 2000);
      return;
    }
    
    runInInjectionContext(this.injector, async () => {
      try {
     // this.isLoading = true; // Mostrar spinner al iniciar intento
        const result = await this.afAuth.signInWithEmailAndPassword(email, password);
        if (result && result.user) {
          this.userId = result.user.uid;
          this.getUserData(result.user.uid);
          console.log('Auto-login exitoso');
        }
     // this.isLoading = false;
      } catch (error) {
        console.error('Error en auto-login:', error);
        this.showMessage('No se pudo iniciar sesión automáticamente', 'error');
        //this.isLoading = false;
        //setTimeout(() => this.router.navigate(['/login']), 2000);
      } finally {
     // this.isLoading = false;
      this.isCheckingAuth = false; // Aquí también
    }

    });
  }
    
  // Método principal para obtener datos por UID
  getUserData(uid: string) {
  this.isLoadingData = true;
    runInInjectionContext(this.injector, () => {
      this.firestore.doc(`users/${uid}`).get().subscribe(
        doc => {
        this.isLoadingData = false;
          if (doc.exists) {
            this.userData = doc.data();
            console.log('Datos del usuario obtenidos correctamente:', this.userData);
          } else {
            console.warn('No se encontró el documento del usuario con UID:', uid);
            this.showMessage('No se encontraron tus datos en el sistema', 'warning');
          }
        },
        error => {
        this.isLoadingData = false;
          console.error('Error al obtener los datos del usuario:', error);
          this.showMessage('Error al acceder a tus datos. Verifica tu sesión.', 'error');
        }
      );
    });
  }

  // Guardar cambios al formulario
async saveChanges() {
  if (!this.userData || !this.userId) {
    this.showMessage('No hay datos para guardar o no estás autenticado', 'error');
    return;
  }
  
  // Guardar el userId y userData para usar dentro del contexto de inyección
  const userId = this.userId;
  const userData = this.userData;
  
  // IMPORTANTE: Toda operación con this.firestore DEBE estar dentro de runInInjectionContext
  await runInInjectionContext(this.injector, () => {
    console.log(1);
    
    // Primero verificamos la autenticación del usuario
    this.afAuth.currentUser.then(async user => {
      console.log(2);
      if (!user || user.uid !== userId) {
        this.showMessage('La sesión ha cambiado o expirado', 'error');
        //setTimeout(() => this.router.navigate(['/login']), 2000);
        return;
      }
      // IMPORTANTE: Crear la referencia dentro del contexto de runInInjectionContext
      const firestoreRef = await this.firestore.doc(`users/${userId}`).update({
        firstName: userData.firstName,
        firstLastName: userData.firstLastName,
        secondLastName: userData.secondLastName,
        address: userData.address,
        number: userData.number,
        floor: userData.floor,
        postal_code: userData.postal_code,
        city: userData.city,
        province: userData.province,
        username: userData.username,
        aacc: userData.aacc,
        country: userData.country,
        phoneNumber: userData.phoneNumber
    });
      
            console.log(4);

      console.log('Referencia creada correctamente');

    localStorage.setItem('userData', JSON.stringify(firestoreRef));

    }).catch(error => {
      console.error('Error al verificar autenticación:', error);
      this.showMessage('Error al verificar tu sesión. Inicia sesión nuevamente.', 'error');
    });
  });
}



  showMessage(message: string, type: 'success' | 'warning' | 'error') {
    if (this.alertComponent) {
      this.alertComponent.showAlerts(message, type);
    } else {
      console.error('AlertComponent no disponible');
      alert(message);
    }
  }

  goToHome() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/']);
    }, 1000);
  }
}
