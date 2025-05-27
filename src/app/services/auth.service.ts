import { Injectable } from '@angular/core';
import { getAuth} from 'firebase/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {


  isUserLogged(): boolean {
    // Comprueba si hay email de usuario guardado en localStorage (tu señal de que ha hecho login en tu app)
    const userEmail = localStorage.getItem('userEmail');
    const firebaseUser = getAuth().currentUser;
    return !!userEmail && !!firebaseUser;  }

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