import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AppointmentService } from '../../../../app/core/services/appointment.service';
import { AuthService } from '../../../../app/core/services/auth.service';
import { Appointment } from '../../../../app/core/models/appointment.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold text-gold mb-2">Hola, {{ auth.getUser()?.full_name }}</h1>
      <p class="text-gray-400 mb-8">Bienvenido a VG BARBERSHOP. Gestiona tus citas fácilmente.</p>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Próxima cita -->
        <div class="bg-dark-gray rounded-xl p-6 border border-gold/20">
          <h2 class="text-xl font-semibold mb-4">Próxima cita</h2>
          <div *ngIf="nextAppointment; else noAppointment">
            <p class="text-white"><strong>Servicio:</strong> {{ nextAppointment.service?.name }}</p>
            <p class="text-white"><strong>Fecha:</strong> {{ nextAppointment.appointment_date }}</p>
            <p class="text-white"><strong>Hora:</strong> {{ nextAppointment.start_time }}</p>
            <button (click)="cancelAppointment(nextAppointment.id)" class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
              Cancelar cita
            </button>
          </div>
          <ng-template #noAppointment>
            <p class="text-gray-400">No tienes citas próximas.</p>
            <a routerLink="/calendar" class="inline-block mt-4 btn-gold">Agendar cita</a>
          </ng-template>
        </div>

        <!-- Accesos rápidos -->
        <div class="bg-dark-gray rounded-xl p-6">
          <h2 class="text-xl font-semibold mb-4">Accesos rápidos</h2>
          <div class="flex flex-col gap-3">
            <a routerLink="/calendar" class="text-gold hover:underline">📅 Ver calendario</a>
            <a routerLink="/history" class="text-gold hover:underline">📜 Historial de citas</a>
            <a routerLink="/reviews" class="text-gold hover:underline">⭐ Mis reseñas</a>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  appointments: Appointment[] = [];
  nextAppointment: Appointment | null = null;

  constructor(public auth: AuthService, private aptService: AppointmentService) {}

  ngOnInit() {
    this.loadAppointments();
  }

  loadAppointments() {
    this.aptService.getMyAppointments().subscribe({
      next: (data) => {
        this.appointments = data;
        const now = new Date();
        this.nextAppointment = this.appointments.find(apt => apt.status === 'confirmed' && new Date(apt.appointment_date + 'T' + apt.start_time) > now) || null;
      }
    });
  }

  cancelAppointment(id: number) {
    this.aptService.cancelAppointment(id).subscribe({
      next: () => {
        alert('Cita cancelada correctamente');
        this.loadAppointments();
      },
      error: (err) => alert(err.error?.error || 'No se pudo cancelar')
    });
  }
}