export interface User {
  id: string;
  full_name: string;
  age?: number;
  city?: string;
  phone: string;
  role: 'client' | 'admin';
  created_at?: string;
}