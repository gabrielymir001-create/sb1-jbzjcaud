export interface Service {
  id: string;
  name: string;
  price: number;
  duration_minutes: number;
}

export interface Appointment {
  client_name: string;
  client_phone: string;
  service_id: string;
  appointment_date: string;
  appointment_time: string;
  notes?: string;
}

export interface BlockedTimeSlot {
  id: string;
  blocked_date: string;
  start_time: string;
  end_time: string;
  reason: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}
