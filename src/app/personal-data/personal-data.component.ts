import { Component, OnInit, ViewChild } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { TranslateService } from "@ngx-translate/core";
import { AlertComponent } from "../alert/alert.component";
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-personal-data',
  standalone: false,
  templateUrl: './personal-data.component.html',
  styleUrl: './personal-data.component.css'
})
export class PersonalDataComponent implements OnInit{
    fadeClass = 'fade-in';

  userData: any = null;
  originalUserData: any = null; // Copia para comparar
 
  @ViewChild(AlertComponent) alertComponent!: AlertComponent;

  constructor(
    private afAuth: AngularFireAuth,
    private firestore: AngularFirestore,
    private translate: TranslateService,
    private router: Router,
    private http: HttpClient

  ) {}

  ngOnInit(): void {
    this.fadeClass = 'fade-in'; // Asegura la animación al entrar

    //console.log('Firestore instance:', this.firestore);

  this.afAuth.authState.subscribe(user => {
    if (user) {
      const uid = user.uid;
      this.firestore
        .doc(`users/${uid}`)
        .get()
        .subscribe(doc => {
          if (doc.exists) {
            this.userData = doc.data();
            this.originalUserData = JSON.parse(JSON.stringify(this.userData));
            localStorage.setItem('userData', JSON.stringify(this.userData)); // ← ¡Refrescamos el localStorage con Firestore!
          } else {
            console.warn('No se encontraron datos en Firestore, usando localStorage');
            this.loadFromLocal();
          }
        }, err => {
          console.error('Error leyendo Firestore:', err);
          this.loadFromLocal();
        });
    } else {
      console.warn('Usuario no autenticado, usando localStorage');
      this.loadFromLocal();
    }
  });
}

  loadFromLocal() {
    const local = localStorage.getItem('userData');
    //console.log('local data', local);
    if (local) {
      this.userData = JSON.parse(local);
    } else {
      this.tryRecoverFromBackend();   
    }
  }

  tryRecoverFromBackend() {
  this.afAuth.currentUser.then(user => {
    if (user?.email) {
      this.http.get<any>(`http://localhost:3000/user-data?email=${user.email}`).subscribe(
        data => {
          this.userData = data;
          this.originalUserData = JSON.parse(JSON.stringify(data));
          localStorage.setItem('userData', JSON.stringify(data));
        },
        err => {
          console.warn('No se pudo recuperar desde backend:', err);
          this.userData = null;
        }
      );
    }
  });
}


saveChanges(): void {
  if (!this.userData || !this.originalUserData) return;

  const changed = !this.objectsAreEqual(this.userData, this.originalUserData);

  if (changed) {
    // Guardar en localStorage
    localStorage.setItem('userData', JSON.stringify(this.userData));

    // Guardar en Firestore si el usuario está autenticado
    this.afAuth.currentUser.then(user => {
      if (user) {
        const uid = user.uid;
        this.firestore
          .doc(`users/${uid}`)
          .set(this.userData, { merge: true }) // merge true para no sobrescribir otros campos
          .then(() => {
            const userModified = this.translate.instant('USER_MODIFIED');
            this.alertComponent.showAlerts(userModified, 'success');

            this.originalUserData = JSON.parse(JSON.stringify(this.userData)); // Actualiza copia


            setTimeout(() => {
              this.alertComponent.cancel();
              this.router.navigate(['/']);
            }, 1500);
          })
          .catch(err => {
            console.error('Error guardando en Firestore:', err);
            const errMsg = this.translate.instant('ERROR_GUARDAR_FIRESTORE');
            this.alertComponent.showAlerts(errMsg, 'error');
          });
          this.http.post('http://localhost:3000/save-user-data', this.userData).subscribe(
          res => console.log('Datos guardados en backend'),
          err => console.error('Error guardando en backend', err)
        );
      } else {
        const noSessionMsg = this.translate.instant('NO_SESSION');
        this.alertComponent.showAlerts(noSessionMsg, 'warning');
      }
    });
  } else {
    const noChangesMsg = this.translate.instant('NO_CHANGES');
    this.alertComponent.showAlerts(noChangesMsg, 'info');
    setTimeout(() => {
      this.alertComponent.cancel();
    }, 1500);
  }
}

  // Función sencilla para comparar dos objetos (propiedades planas)
  objectsAreEqual(obj1: any, obj2: any): boolean {
    return JSON.stringify(obj1) === JSON.stringify(obj2);
  }

    goToHome() {
    this.fadeClass = 'fade-out';
    setTimeout(() => {
      this.router.navigate(['/']);
    }, 1000);
  }
}
