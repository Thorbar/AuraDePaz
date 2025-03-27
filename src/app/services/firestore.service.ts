import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FirestoreService {
  constructor(private firestore: AngularFirestore) { }

  async isUsernameTaken(username: string): Promise<boolean> {
    const usersRef = this.firestore.collection('users', ref => ref.where('username', '==', username));
    const querySnapshot = await usersRef.get().toPromise();
    return querySnapshot?.empty ? false : true;
  }
}
