import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(private firestore: AngularFirestore) {}

  createUser(userData: any) {
    return this.firestore.collection("users").doc(userData.email).set(userData);
  }
}
