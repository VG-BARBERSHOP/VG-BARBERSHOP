import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../app/core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="bg-dark-gray border-b border-gold/20 sticky top-0 z-50">
      <div class="container mx-auto px-4 py-3 flex justify-between items-center">
        <a routerLink="/" class="flex items-center gap-2">
          <img src="assets/logo.svg" alt="VG BARBERSHOP" class="h-8">
          <span class="text-gold font-bold text-xl hidden sm:inline">VG</span>
        </a>
        <div class="flex items-center gap-4">
          <ng-container *ngIf="auth.isLoggedIn(); else loginBtn">
            <span class="text-white hidden md:inline">{{ auth.getUser()?.full_name }}</span>
            <button (click)="logout()" class="text-gold hover:text-white transition">Salir</button>
          </ng-container>
          <ng-template #loginBtn>
            <a routerLink="/login" class="text-gold hover:text-white">Ingresar</a>
          </ng-template>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class NavbarComponent {
  constructor(public auth: AuthService) {}

  logout() {
    this.auth.logout();
  }
}