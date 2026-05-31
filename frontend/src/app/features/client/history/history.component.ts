import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppointmentService } from '../../../../app/core/services/appointment.service';
import { Appointment } from '../../../../app/core/models/appointment.model';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold text-gold mb-6">Historial de citas</h1>
      <div class="bg-dark-gray rounded-xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead class="bg-gold/10">
              <tr><th class="px-4 py-2 text-left">Fecha</th><th class="px-4 py-2 text-left">Hora</th><th class="px-4 py-2 text-left">Servicio</th><th class="px-4 py-2 text-left">Estado</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let apt of appointments" class="border-t border-gray-700">
                <td class="px-4 py-2">{{ apt.appointment_date }}</td>
                <td class="px-4 py-2">{{ apt.start_time }}</td>
                <td class="px-4 py-2">{{ apt.service?.name }}</td>
                <td class="px-4 py-2">
                  <span [class.text-green-400]="apt.status === 'confirmed'" [class.text-red-400]="apt.status === 'cancelled'" [class.text-yellow-400]="apt.status === 'completed'">
                    {{ apt.status }}
                  </span>
                </td>
              </tr>
              <tr *ngIf="appointments.length === 0"><td colspan="4" class="text-center py-4">No hay citas</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class HistoryComponent implements OnInit {
  appointments: Appointment[] = [];
  constructor(private aptService: AppointmentService) {}
  ngOnInit() {
    this.aptService.getMyAppointments().subscribe(data => this.appointments = data);
  }
}