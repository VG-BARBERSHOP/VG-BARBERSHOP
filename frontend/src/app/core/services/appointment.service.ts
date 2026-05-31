import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../src/environments/environment';
import { Appointment, Service } from '../models/appointment.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAvailableSlots(date: string): Observable<{ start: string; end: string }[]> {
    return this.http.get<{ start: string; end: string }[]>(`${this.api}/appointments/slots?date=${date}`);
  }

  getMyAppointments(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.api}/appointments/my-appointments`);
  }

  createAppointment(data: any): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.api}/appointments`, data);
  }

  cancelAppointment(id: number): Observable<any> {
    return this.http.put(`${this.api}/appointments/${id}/cancel`, {});
  }

  getServices(): Observable<Service[]> {
    // El backend aún no tiene endpoint de servicios, pero lo crearemos rápidamente.
    // Mientras, usamos datos mock, pero lo ideal es crearlo en backend.
    // Para que funcione, agregaré un endpoint simple en el backend más abajo en el readme.
    return this.http.get<Service[]>(`${this.api}/services`);
  }
}