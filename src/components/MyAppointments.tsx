import { useState, useEffect } from 'react';
import { Calendar, Clock, X, AlertCircle, CreditCard } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Service } from '../types';

interface AppointmentWithServices {
  id: string;
  client_name: string;
  client_phone: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  notes: string | null;
  total_amount: number;
  created_at: string;
  subscription_id: string | null;
  services: Service[];
}

export default function MyAppointments() {
  const { user, loading: authLoading } = useAuth();
  const [appointments, setAppointments] = useState<AppointmentWithServices[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('MyAppointments - User:', user?.id, 'Auth loading:', authLoading);
    if (user) {
      loadAppointments();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const { data: servicesData } = await supabase
        .from('services')
        .select('*')
        .order('price', { ascending: true });
      setServices(servicesData || []);

      console.log('Loading appointments for user:', user?.id);
      const { data: appointmentsData, error: appointmentsError } = await supabase
        .from('appointments')
        .select('*')
        .eq('user_id', user?.id)
        .order('appointment_date', { ascending: false })
        .order('appointment_time', { ascending: false });

      console.log('Appointments data:', appointmentsData);
      console.log('Appointments error:', appointmentsError);

      if (appointmentsError) {
        console.error('Error loading appointments:', appointmentsError);
        throw appointmentsError;
      }

      if (appointmentsData) {
        const appointmentsWithServices = await Promise.all(
          appointmentsData.map(async (apt) => {
            const { data: aptServices } = await supabase
              .from('appointment_services')
              .select('service_id')
              .eq('appointment_id', apt.id);

            const serviceIds = aptServices?.map(s => s.service_id) || [];
            const aptServiceDetails = servicesData?.filter(s => serviceIds.includes(s.id)) || [];

            return {
              ...apt,
              services: aptServiceDetails,
            };
          })
        );
        setAppointments(appointmentsWithServices);
      }
    } catch (error) {
      console.error('Error loading appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const cancelAppointment = async (appointmentId: string) => {
    if (!confirm('Tem certeza que deseja cancelar este agendamento? Esta ação não pode ser desfeita.')) return;

    try {
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', appointmentId);

      if (error) throw error;
      loadAppointments();
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      alert('Erro ao cancelar agendamento');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pendente';
      case 'confirmed':
        return 'Confirmado';
      case 'cancelled':
        return 'Cancelado';
      case 'completed':
        return 'Concluído';
      default:
        return status;
    }
  };

  if (!user) {
    console.log('MyAppointments - No user, not rendering');
    return null;
  }

  console.log('MyAppointments - Rendering with', appointments.length, 'appointments');

  if (loading) {
    return (
      <section className="py-24 bg-gradient-to-br from-zinc-50 via-white to-zinc-100 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 right-10 w-96 h-96 bg-amber-500 rounded-full blur-3xl"></div>
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-t-amber-500 border-r-amber-500 border-b-transparent border-l-transparent mx-auto mb-6"></div>
            <p className="text-zinc-700 text-xl font-bold">Carregando seus agendamentos...</p>
          </div>
        </div>
      </section>
    );
  }

  if (appointments.length === 0) {
    return (
      <section className="py-24 bg-gradient-to-br from-zinc-50 via-white to-zinc-100 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 right-10 w-96 h-96 bg-amber-500 rounded-full blur-3xl"></div>
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-16 border border-white/20">
              <div className="bg-gradient-to-br from-amber-100 to-amber-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Calendar size={48} className="text-amber-600" />
              </div>
              <h3 className="text-3xl font-bold text-zinc-900 mb-4">
                Nenhum Agendamento
              </h3>
              <p className="text-zinc-600 text-lg leading-relaxed">
                Você ainda não possui agendamentos. Faça seu primeiro agendamento e experimente nossos serviços premium!
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="my-appointments" className="py-24 bg-gradient-to-br from-zinc-50 via-white to-zinc-100 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-10 w-96 h-96 bg-amber-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-amber-600 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 backdrop-blur-sm border border-amber-500/20 rounded-full px-5 py-2 mb-4">
            <Calendar className="text-amber-600" size={18} />
            <span className="text-amber-600 font-semibold text-sm">Seus Agendamentos</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-zinc-900 mb-4">
            Meus Agendamentos
          </h2>
          <p className="text-zinc-600 text-lg max-w-2xl mx-auto">
            Visualize e gerencie todos os seus agendamentos em um só lugar
          </p>
        </div>

        <div className="grid gap-8 max-w-5xl mx-auto">
          {appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-500 p-8 border border-white/20 transform hover:-translate-y-1"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6 pb-6 border-b-2 border-zinc-100">
                <div>
                  <div className="flex items-center gap-3">
                    <span className={`inline-block px-5 py-2.5 rounded-xl text-sm font-bold border-2 shadow-md ${getStatusColor(appointment.status)}`}>
                      {getStatusText(appointment.status)}
                    </span>
                  </div>
                </div>
                {(appointment.status === 'pending' || appointment.status === 'confirmed') && (
                  <button
                    onClick={() => cancelAppointment(appointment.id)}
                    className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2 font-bold transform hover:-translate-y-0.5"
                    title="Cancelar agendamento"
                  >
                    <X size={20} />
                    <span>Cancelar Agendamento</span>
                  </button>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-5 mb-6">
                <div className="flex items-center gap-4 bg-gradient-to-br from-zinc-50 to-white rounded-2xl p-5 border border-zinc-100 hover:border-amber-200 transition-all duration-300 hover:shadow-md">
                  <div className="bg-gradient-to-br from-amber-500 to-amber-600 p-3.5 rounded-xl shadow-lg">
                    <Calendar size={24} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500 font-bold mb-1 uppercase tracking-wide">Data</p>
                    <p className="text-zinc-900 font-bold text-lg">
                      {new Date(appointment.appointment_date + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 bg-gradient-to-br from-zinc-50 to-white rounded-2xl p-5 border border-zinc-100 hover:border-amber-200 transition-all duration-300 hover:shadow-md">
                  <div className="bg-gradient-to-br from-amber-500 to-amber-600 p-3.5 rounded-xl shadow-lg">
                    <Clock size={24} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500 font-bold mb-1 uppercase tracking-wide">Horário</p>
                    <p className="text-zinc-900 font-bold text-lg">{appointment.appointment_time}</p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-sm font-bold text-zinc-700 mb-3 uppercase tracking-wide">Serviços Contratados:</p>
                <div className="flex flex-wrap gap-3">
                  {appointment.services.map((service) => (
                    <span
                      key={service.id}
                      className="bg-gradient-to-r from-amber-100 to-amber-50 text-amber-800 px-4 py-2.5 rounded-xl text-sm font-bold border-2 border-amber-200 shadow-sm hover:shadow-md transition-all duration-300"
                    >
                      {service.name}
                    </span>
                  ))}
                </div>
              </div>

              {appointment.subscription_id ? (
                <div className="bg-gradient-to-r from-green-50 via-green-100 to-green-50 rounded-2xl p-6 border-2 border-green-300 shadow-lg mb-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-green-200 p-2 rounded-lg">
                      <CreditCard size={24} className="text-green-700" />
                    </div>
                    <div className="flex-1">
                      <span className="text-base font-bold text-green-900 uppercase tracking-wide">Pago com Assinatura</span>
                      <p className="text-sm text-green-700 mt-1">Este agendamento foi coberto pela sua assinatura</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-gradient-to-r from-amber-50 via-amber-100 to-amber-50 rounded-2xl p-6 border-2 border-amber-300 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-amber-900 uppercase tracking-wide">Valor Total:</span>
                    <span className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-amber-500 bg-clip-text text-transparent">
                      R$ {appointment.total_amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              {appointment.notes && (
                <div className="mt-6 bg-gradient-to-br from-zinc-50 to-white rounded-2xl p-5 border-2 border-zinc-200 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="bg-amber-100 p-2 rounded-lg">
                      <AlertCircle size={20} className="text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-zinc-700 mb-2 uppercase tracking-wide">Observações:</p>
                      <p className="text-zinc-600 leading-relaxed">{appointment.notes}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
