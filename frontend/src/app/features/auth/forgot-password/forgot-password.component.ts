import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NotificationService } from '../../../../app/core/services/notification.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {
  step = 1; // 1: solicitar código, 2: verificar código y nueva contraseña
  
  phoneForm = this.fb.group({
    phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]]
  });
  
  resetForm = this.fb.group({
    code: ['', [Validators.required, Validators.minLength(6)]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required]
  }, { validators: this.passwordMatchValidator });
  
  hidePassword = true;
  hideConfirm = true;
  isLoading = false;
  private api = environment.apiUrl;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private notify: NotificationService,
    private http: HttpClient
  ) {}

  passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const pass = group.get('newPassword')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return pass === confirm ? null : { mismatch: true };
  }

  requestCode() {
    if (this.phoneForm.valid && !this.isLoading) {
      this.isLoading = true;
      
      // Simular envío de código (después conectar con Twilio)
      setTimeout(() => {
        this.isLoading = false;
        this.notify.showSuccess('Código enviado a tu teléfono (simulado: 123456)');
        this.step = 2;
      }, 1500);
      
      // Endpoint real (descomentar cuando tengas backend)
      /*
      this.http.post(`${this.api}/auth/request-reset`, { phone: this.phoneForm.value.phone })
        .subscribe({
          next: () => {
            this.isLoading = false;
            this.notify.showSuccess('Código enviado a tu teléfono');
            this.step = 2;
          },
          error: () => {
            this.isLoading = false;
            this.notify.showError('Error al enviar código');
          }
        });
      */
    }
  }

  resetPassword() {
    if (this.resetForm.valid && !this.isLoading) {
      this.isLoading = true;
      
      // Simular cambio de contraseña
      setTimeout(() => {
        this.isLoading = false;
        this.notify.showSuccess('Contraseña actualizada correctamente');
        this.router.navigate(['/login']);
      }, 1500);
      
      // Endpoint real
      /*
      this.http.post(`${this.api}/auth/reset-password`, {
        phone: this.phoneForm.value.phone,
        code: this.resetForm.value.code,
        newPassword: this.resetForm.value.newPassword
      }).subscribe({
        next: () => {
          this.isLoading = false;
          this.notify.showSuccess('Contraseña actualizada');
          this.router.navigate(['/login']);
        },
        error: () => {
          this.isLoading = false;
          this.notify.showError('Código inválido o expirado');
        }
      });
      */
    }
  }
}