import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppointmentService } from '../../../../app/core/services/appointment.service';
import { AuthService } from '../../../../app/core/services/auth.service';
import { NotificationService } from '../../../../app/core/services/notification.service';
import { Service } from '../../../../app/core/models/appointment.model';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <div class="container mx-auto px-4 py-8 max-w-2xl">
      <h1 class="text-3xl font-bold text-gold mb-6">Reservar cita</h1>
      <div class="bg-dark-gray rounded-xl p-6">
        <form [formGroup]="bookingForm" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline" class="w-full mb-4">
            <mat-label>Servicio</mat-label>
            <mat-select formControlName="service_id">
              <mat-option *ngFor="let service of services" [value]="service.id">
                {{ service.name }} - \${{ service.price }} ({{ service.duration_minutes }} min)
              </mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="w-full mb-4">
            <mat-label>Fecha</mat-label>
            <input matInput type="date" formControlName="appointment_date" [min]="minDate">
          </mat-form-field>

          <mat-form-field appearance="outline" class="w-full mb-4">
            <mat-label>Hora</mat-label>
            <mat-select formControlName="start_time">
              <mat-option *ngFor="let slot of availableSlots" [value]="slot.start">
                {{ slot.start }} - {{ slot.end }}
              </mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="w-full mb-4">
            <mat-label>Nombre de acompañante (opcional)</mat-label>
            <input matInput formControlName="companion_name">
          </mat-form-field>

          <mat-form-field appearance="outline" class="w-full mb-6">
            <mat-label>Teléfono de acompañante</mat-label>
            <input matInput formControlName="companion_phone">
          </mat-form-field>

          <button mat-raised-button class="btn-gold w-full" type="submit" [disabled]="bookingForm.invalid || !availableSlots.length">
            Confirmar reserva
          </button>
        </form>
      </div>
    </div>
  `
})
export class BookingComponent implements OnInit {
  bookingForm = this.fb.group({
    service_id: [null, Validators.required],
    appointment_date: ['', Validators.required],
    start_time: ['', Validators.required],
    companion_name: [''],
    companion_phone: ['']
  });
  services: Service[] = [];
  availableSlots: { start: string; end: string }[] = [];
  minDate = new Date().toISOString().split('T')[0];

  constructor(
    private fb: FormBuilder,
    private aptService: AppointmentService,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private notify: NotificationService
  ) {}

  ngOnInit() {
    // Obtener fecha de query params
    this.route.queryParams.subscribe(params => {
      if (params['date']) {
        this.bookingForm.patchValue({ appointment_date: params['date'] });
        this.loadSlots(params['date']);
      }
    });
    this.aptService.getServices().subscribe(services => this.services = services);
    this.bookingForm.get('appointment_date')?.valueChanges.subscribe(date => {
      if (date) this.loadSlots(date);
    });
  }

  loadSlots(date: string) {
    this.aptService.getAvailableSlots(date).subscribe(slots => {
      this.availableSlots = slots;
    });
  }

  onSubmit() {
    if (this.bookingForm.valid) {
      const data = {
        user_id: this.auth.getUser()?.id,
        ...this.bookingForm.value
      };
      this.aptService.createAppointment(data).subscribe({
        next: () => {
          this.notify.showSuccess('Cita reservada exitosamente');
          this.router.navigate(['/dashboard']);
        },
        error: (err) => this.notify.showError(err.error?.error || 'Error al reservar')
      });
    }
  }
}