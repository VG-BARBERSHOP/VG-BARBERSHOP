export interface Appointment {
  id: number;
  user_id: string;
  service_id: number;
  service?: Service;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: 'confirmed' | 'cancelled' | 'completed' | 'rescheduled';
  companion_name?: string;
  companion_phone?: string;
  created_at?: string;
}

export interface Service {
  id: number;
  name: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
}