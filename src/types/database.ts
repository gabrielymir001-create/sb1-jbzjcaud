export type Database = {
  public: {
    Tables: {
      services: {
        Row: {
          id: string;
          name: string;
          price: number;
          duration_minutes: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          price: number;
          duration_minutes?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          price?: number;
          duration_minutes?: number;
          created_at?: string;
        };
      };
      appointments: {
        Row: {
          id: string;
          client_name: string;
          client_phone: string;
          service_id: string;
          appointment_date: string;
          appointment_time: string;
          status: 'pending' | 'completed' | 'cancelled';
          payment_method: 'pix' | 'cash' | null;
          completed_at: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_name: string;
          client_phone: string;
          service_id: string;
          appointment_date: string;
          appointment_time: string;
          status?: 'pending' | 'completed' | 'cancelled';
          payment_method?: 'pix' | 'cash' | null;
          completed_at?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          client_name?: string;
          client_phone?: string;
          service_id?: string;
          appointment_date?: string;
          appointment_time?: string;
          status?: 'pending' | 'completed' | 'cancelled';
          payment_method?: 'pix' | 'cash' | null;
          completed_at?: string | null;
          notes?: string | null;
          created_at?: string;
        };
      };
      user_profiles: {
        Row: {
          id: string;
          email: string;
          cpf: string;
          phone: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          cpf: string;
          phone: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          cpf?: string;
          phone?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan: 'mensal' | 'trimestral' | 'semestral' | 'anual';
          status: 'active' | 'cancelled' | 'expired';
          start_date: string;
          end_date: string;
          appointments_remaining: number;
          appointments_total: number;
          price_paid: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          plan: 'mensal' | 'trimestral' | 'semestral' | 'anual';
          status?: 'active' | 'cancelled' | 'expired';
          start_date: string;
          end_date: string;
          appointments_remaining: number;
          appointments_total: number;
          price_paid: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          plan?: 'mensal' | 'trimestral' | 'semestral' | 'anual';
          status?: 'active' | 'cancelled' | 'expired';
          start_date?: string;
          end_date?: string;
          appointments_remaining?: number;
          appointments_total?: number;
          price_paid?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
};
