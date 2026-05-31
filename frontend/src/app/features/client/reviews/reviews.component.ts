import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="container mx-auto px-4 py-8"><h1 class="text-3xl font-bold text-gold">Mis reseñas</h1><p class="mt-4">Próximamente podrás calificar tus servicios.</p></div>`
})
export class ReviewsComponent {}