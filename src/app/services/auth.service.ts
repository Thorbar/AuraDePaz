import { Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';


@Injectable({
  providedIn: 'root'
})
export class AuthService {


  constructor(private afAuth: AngularFireAuth){}

  async isUserLogged(): Promise<boolean> {
    const userEmail = localStorage.getItem('userEmail');
    const firebaseUser = await this.afAuth.currentUser;
    return !!userEmail && !!firebaseUser;
  }
  
  login(email: string) {
    localStorage.setItem('userEmail', email);
  }

  logout() {
    localStorage.removeItem('userEmail');
  }

  getUserEmail(): string | null {
    return localStorage.getItem('userEmail');
  }
}