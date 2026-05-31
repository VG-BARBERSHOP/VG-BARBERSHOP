import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../app/core/services/auth.service';
import { NotificationService } from '../../../../app/core/services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm = this.fb.group({
    phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
    password: ['', Validators.required]
  });
  hidePassword = true;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private notify: NotificationService
  ) {}

  onSubmit() {
    if (this.loginForm.valid && !this.isLoading) {
      this.isLoading = true;
      this.auth.login(this.loginForm.value.phone!, this.loginForm.value.password!)
        .subscribe({
          next: () => {
            this.isLoading = false;
            this.notify.showSuccess('Inicio de sesión exitoso');
            if (this.auth.isAdmin()) this.router.navigate(['/admin/dashboard']);
            else this.router.navigate(['/dashboard']);
          },
          error: () => {
            this.isLoading = false;
            this.notify.showError('Teléfono o contraseña incorrectos');
          }
        });
    }
  }
}