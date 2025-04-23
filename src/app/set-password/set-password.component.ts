import { Component, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AlertComponent } from '../alert/alert.component';
import { AngularFireAuth } from '@angular/fire/compat/auth'; // Firebase Auth
import { confirmPasswordReset } from 'firebase/auth'; // Para confirmar el reseteo de la contraseña

@Component({
  selector: 'app-set-password',
  standalone: false,
  templateUrl: './set-password.component.html',
  styleUrls: ['./set-password.component.css']
})
export class SetPasswordComponent {
  @ViewChild(AlertComponent) alertComponent!: AlertComponent;

  token = '';
  form!: ReturnType<FormBuilder['group']>;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private translate: TranslateService,
    private afAuth: AngularFireAuth // Firebase Auth
  ) {
    // Obtener el token de la URL
    this.route.queryParams.subscribe(params => {
      this.token = params['oobCode'] || ''; // Firebase pasa el código como 'oobCode'
    });

    this.form = this.fb.group({
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(30),
          Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)
        ]
      ],
      confirmPassword: ['']
    });
  }

  get passwordsMatch() {
    return this.form.value.password === this.form.value.confirmPassword;
  }

  onConfirm() {
    if (this.form.valid && this.passwordsMatch) {
      const newPassword = this.form.value.password;

      // Usar Firebase para confirmar el restablecimiento de la contraseña
      this.afAuth.confirmPasswordReset(this.token, newPassword)
        .then(() => {
          const successMsg = this.translate.instant('CONTRASEÑA_MODIFICADA');
          this.alertComponent.showAlerts(successMsg, 'info');

          // Redirigir después de 1.5 segundos
          setTimeout(() => {
            this.router.navigate(['/']);
          }, 1500);
        })
        .catch((error) => {
          console.error('❌ Error actualizando la contraseña en Firebase:', error);

          const errorMsg = this.translate.instant('ERROR_ACTUALIZAR_CONTRASEÑA');
          this.alertComponent.showAlerts(errorMsg, 'error');
        });
    } else {
      const errorMsg = this.translate.instant('FORMULARIO_NO_VALIDO');
      this.alertComponent.showAlerts(errorMsg, 'error');
    }
  }

  onCancel() {
    this.router.navigate(['/']);
  }
}
