import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection, DocumentData } from "@angular/fire/compat/firestore";
import { Observable, forkJoin } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FirestoreService {
  constructor(private firestore: AngularFirestore) {}

  async isUsernameTaken(username: string): Promise<boolean> {
    const usersRef = this.firestore.collection('users', ref => ref.where('username', '==', username));
    const querySnapshot = await usersRef.get().toPromise();
    return querySnapshot?.empty ? false : true;
  }

  // 🚀 Método que devuelve los pigmentos y olores
  getDatos(): Observable<{ pigmentos: any[]; olores: any[] }> {
    const pigmentos$ = this.firestore.collection('pigmentos').valueChanges();
    const olores$ = this.firestore.collection('olores').valueChanges();

    // Usamos forkJoin para devolver ambos en una sola emisión
    return forkJoin({
      pigmentos: pigmentos$,
      olores: olores$,
    });
  }
}
