import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <footer class="bg-dark-gray border-t border-gold/20 py-6 mt-auto">
      <div class="container mx-auto px-4 text-center text-gray-400 text-sm">
        <p>&copy; 2025 VG BARBERSHOP - Estilo y elegancia</p>
      </div>
    </footer>
  `
})
export class FooterComponent {}