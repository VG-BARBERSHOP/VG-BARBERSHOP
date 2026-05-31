import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../src/environments/environment';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getStats(): Observable<any> {
    return this.http.get(`${this.api}/admin/stats`);
  }

  updateSchedule(schedules: any[]): Observable<any> {
    return this.http.put(`${this.api}/admin/schedule`, { schedules });
  }

  getAllAppointments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/admin/appointments`);
  }
}