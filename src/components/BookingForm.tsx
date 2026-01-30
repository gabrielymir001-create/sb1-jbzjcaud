import { useState, useEffect } from 'react';
import { Calendar, Clock, User, Phone, FileText, Check, DollarSign, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Service } from '../types';

interface DailyAppointment {
  id: string;
  client_name: string;
  appointment_time: string;
  status: string;
  appointment_services: Array<{
    services: {
      name: string;
    };
  }>;
}

interface Subscription {
  id: string;
  plan: string;
  appointments_remaining: number;
  appointments_total: number;
  status: string;
}

export default function BookingForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [todayAppointments, setTodayAppointments] = useState<DailyAppointment[]>([]);
  const [acceptingBookings, setAcceptingBookings] = useState(true);
  const [activeSubscription, setActiveSubscription] = useState<Subscription | null>(null);
  const [useSubscription, setUseSubscription] = useState(false);
  const [formData, setFormData] = useState({
    client_name: '',
    client_phone: '',
    appointment_date: '',
    appointment_time: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadServices();
    loadTodayAppointments();
    loadSettings();
    if (user) {
      setFormData(prev => ({
        ...prev,
        client_name: user.user_metadata?.full_name || '',
      }));
      loadActiveSubscription();
    }
  }, [user]);

  const loadSettings = async () => {
    const { data } = await supabase
      .from('barbershop_settings')
      .select('accepting_bookings')
      .maybeSingle();

    if (data) {
      setAcceptingBookings(data.accepting_bookings);
    }
  };

  const loadActiveSubscription = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .gt('appointments_remaining', 0)
      .maybeSingle();

    console.log('Active subscription loaded:', data, error);
    setActiveSubscription(data);

    // If no active subscription with remaining appointments, uncheck the option
    if (!data) {
      setUseSubscription(false);
    }
  };

  const loadTodayAppointments = async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data } = await supabase
      .from('appointments')
      .select(`
        id,
        client_name,
        appointment_time,
        status,
        appointment_services (
          services (
            name
          )
        )
      `)
      .eq('appointment_date', today)
      .eq('status', 'pending')
      .order('appointment_time', { ascending: true });

    setTodayAppointments(data || []);
  };

  const loadServices = async () => {
    const { data } = await supabase
      .from('services')
      .select('*')
      .order('price', { ascending: true });
    setServices(data || []);
  };

  const calculateTotalDuration = () => {
    return selectedServices.reduce((total, serviceId) => {
      const service = services.find(s => s.id === serviceId);
      return total + (service?.duration_minutes || 0);
    }, 0);
  };

  const checkBlockedTime = async (date: string, time: string): Promise<boolean> => {
    try {
      const { data: blockedTimes } = await supabase
        .from('blocked_time_slots')
        .select('*')
        .eq('blocked_date', date);

      if (!blockedTimes || blockedTimes.length === 0) return false;

      const [hours, minutes] = time.split(':').map(Number);
      const requestedMinutes = hours * 60 + minutes;

      for (const blocked of blockedTimes) {
        const [startHours, startMinutes] = blocked.start_time.split(':').map(Number);
        const [endHours, endMinutes] = blocked.end_time.split(':').map(Number);

        const blockedStart = startHours * 60 + startMinutes;
        const blockedEnd = endHours * 60 + endMinutes;

        if (requestedMinutes >= blockedStart && requestedMinutes < blockedEnd) {
          return true;
        }
      }

      return false;
    } catch (err) {
      console.error('Error checking blocked time:', err);
      return false;
    }
  };

  const checkTimeConflict = async (date: string, time: string): Promise<boolean> => {
    try {
      const totalDuration = calculateTotalDuration();
      const [hours, minutes] = time.split(':').map(Number);
      const requestedStart = hours * 60 + minutes;
      const requestedEnd = requestedStart + totalDuration;

      const { data: existingAppointments } = await supabase
        .from('appointments')
        .select(`
          *,
          appointment_services (
            service_id,
            services (
              duration_minutes
            )
          )
        `)
        .eq('appointment_date', date)
        .eq('status', 'pending');

      if (!existingAppointments) return false;

      for (const appointment of existingAppointments) {
        const [existingHours, existingMinutes] = appointment.appointment_time.split(':').map(Number);
        const existingStart = existingHours * 60 + existingMinutes;

        const existingDuration = appointment.appointment_services?.reduce((total: number, as: any) => {
          return total + (as.services?.duration_minutes || 0);
        }, 0) || 0;

        const existingEnd = existingStart + existingDuration;

        // Verifica se há sobreposição de horários
        // Há conflito se o novo agendamento termina depois do início do existente
        // E começa antes do fim do existente
        const hasConflict = requestedEnd > existingStart && requestedStart < existingEnd;

        if (hasConflict) {
          return true;
        }
      }

      return false;
    } catch (err) {
      console.error('Error checking time conflict:', err);
      return false;
    }
  };

  const toggleService = (serviceId: string) => {
    setSelectedServices(prev =>
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const calculateTotal = () => {
    return selectedServices.reduce((total, serviceId) => {
      const service = services.find(s => s.id === serviceId);
      return total + (service?.price || 0);
    }, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted');

    if (selectedServices.length === 0) {
      setError('Selecione pelo menos um serviço');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      console.log('Checking for blocked times...');
      const isBlocked = await checkBlockedTime(formData.appointment_date, formData.appointment_time);

      if (isBlocked) {
        setError('Este horário está bloqueado para agendamentos. Por favor, escolha outro horário.');
        setLoading(false);
        return;
      }

      console.log('Checking for time conflicts...');
      const hasConflict = await checkTimeConflict(formData.appointment_date, formData.appointment_time);

      if (hasConflict) {
        setError('Este horário já está ocupado. Por favor, escolha outro horário.');
        setLoading(false);
        return;
      }

      console.log('Starting appointment creation...');

      // Validate subscription if using it
      if (useSubscription) {
        if (!activeSubscription) {
          setError('Nenhuma assinatura ativa encontrada.');
          setLoading(false);
          return;
        }

        console.log('=== SUBSCRIPTION VALIDATION ===');
        console.log('Active Subscription:', activeSubscription);
        console.log('Appointments Remaining:', activeSubscription.appointments_remaining);

        if (activeSubscription.appointments_remaining <= 0) {
          setError('Sua assinatura não tem agendamentos disponíveis.');
          setLoading(false);
          return;
        }

        // Double-check subscription in database
        const { data: dbSubscription, error: subError } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('id', activeSubscription.id)
          .maybeSingle();

        console.log('DB Subscription Check:', dbSubscription, subError);

        if (subError || !dbSubscription) {
          setError('Erro ao validar assinatura. Por favor, recarregue a página.');
          setLoading(false);
          return;
        }

        if (dbSubscription.appointments_remaining <= 0) {
          setError('Sua assinatura não tem mais agendamentos disponíveis.');
          setLoading(false);
          return;
        }

        if (dbSubscription.status !== 'active') {
          setError('Sua assinatura não está ativa.');
          setLoading(false);
          return;
        }
      }

      const totalAmount = calculateTotal();

      const appointmentData: any = {
        client_name: formData.client_name,
        client_phone: formData.client_phone,
        appointment_date: formData.appointment_date,
        appointment_time: formData.appointment_time,
        notes: formData.notes,
        total_amount: useSubscription ? 0 : totalAmount,
        status: 'pending',
      };

      if (user?.id) {
        appointmentData.user_id = user.id;
        console.log('User ID added:', user.id);
      }

      if (useSubscription && activeSubscription) {
        appointmentData.subscription_id = activeSubscription.id;
        console.log('Subscription ID added:', activeSubscription.id);
      }

      console.log('=== ATTEMPTING TO CREATE APPOINTMENT ===');
      console.log('Appointment Data:', JSON.stringify(appointmentData, null, 2));
      console.log('User ID:', user?.id);
      console.log('Active Subscription:', activeSubscription);
      console.log('Using Subscription:', useSubscription);

      // Use database function to create appointment atomically
      const { data: result, error: rpcError } = await supabase.rpc('create_appointment_with_validation', {
        p_client_name: appointmentData.client_name,
        p_client_phone: appointmentData.client_phone,
        p_appointment_date: appointmentData.appointment_date,
        p_appointment_time: appointmentData.appointment_time,
        p_notes: appointmentData.notes || '',
        p_total_amount: appointmentData.total_amount,
        p_status: appointmentData.status,
        p_user_id: appointmentData.user_id || null,
        p_subscription_id: appointmentData.subscription_id || null,
        p_service_ids: selectedServices
      });

      console.log('=== APPOINTMENT CREATION RESULT ===');
      console.log('Result:', result);
      console.log('RPC Error:', rpcError);

      if (rpcError) {
        console.error('=== RPC ERROR DETAILS ===');
        console.error('Full Error Object:', JSON.stringify(rpcError, null, 2));
        throw rpcError;
      }

      if (!result.success) {
        console.error('=== APPOINTMENT CONFLICT ===');
        console.error('Error:', result.error);
        console.error('Conflict with:', result.conflict_with);
        console.error('Conflict time:', result.conflict_time);
        setError(result.error);
        setLoading(false);
        return;
      }

      console.log('Appointment created successfully!');
      setSuccess(true);
      setFormData({
        client_name: user?.user_metadata?.full_name || '',
        client_phone: '',
        appointment_date: '',
        appointment_time: '',
        notes: '',
      });
      setSelectedServices([]);
      setUseSubscription(false);
      loadTodayAppointments();
      if (user) {
        loadActiveSubscription();
      }

      setTimeout(() => setSuccess(false), 5000);
    } catch (err: any) {
      console.error('Error creating appointment:', err);

      let errorMessage = 'Erro ao agendar. Tente novamente.';

      if (err?.message) {
        console.error('Error message:', err.message);
        errorMessage = `Erro: ${err.message}`;
      }

      if (err?.code) {
        console.error('Error code:', err.code);
        if (err.code === '23503') {
          errorMessage = 'Erro: Assinatura inválida ou serviço não encontrado.';
        } else if (err.code === '23505') {
          errorMessage = 'Erro: Este horário já está reservado.';
        }
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const minDate = new Date().toISOString().split('T')[0];
  const totalAmount = calculateTotal();

  return (
    <section id="booking" className="py-20 bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 right-10 w-96 h-96 bg-amber-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-amber-600 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl relative z-10">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 backdrop-blur-sm border border-amber-500/30 rounded-lg px-4 py-2 mb-4">
            <Calendar className="text-amber-400" size={18} />
            <span className="text-amber-300 font-semibold text-sm">Agendamento Online</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Agende seu Horário</h2>
          <p className="text-zinc-300 text-base max-w-2xl mx-auto">
            Preencha o formulário abaixo e garanta seu atendimento
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="max-w-3xl">

          {!acceptingBookings && (
            <div className="bg-red-50 border border-red-200 text-red-900 p-5 rounded-xl mb-6">
              <div className="flex items-start gap-3">
                <div className="bg-red-100 p-2 rounded-lg flex-shrink-0">
                  <Clock size={20} className="text-red-600" />
                </div>
                <div>
                  <p className="font-bold text-base mb-1">Agendamentos Temporariamente Suspensos</p>
                  <p className="text-red-700 text-sm font-medium">
                    Barbeiro está na academia tentando entrar no sheipe
                  </p>
                  <p className="text-red-600 text-xs mt-1.5">
                    Os agendamentos já marcados continuam válidos e serão atendidos normalmente.
                  </p>
                </div>
              </div>
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-900 p-5 rounded-xl mb-6 flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-lg flex-shrink-0">
                <Check size={20} className="text-green-600" />
              </div>
              <div>
                <p className="font-bold text-sm">Agendamento realizado com sucesso!</p>
                <p className="text-green-700 text-xs mt-0.5">Entraremos em contato em breve para confirmar.</p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-900 p-5 rounded-xl mb-6">
              <p className="font-semibold text-sm">{error}</p>
            </div>
          )}

          {!user && (
            <div className="bg-blue-50 border border-blue-200 text-blue-900 p-5 rounded-xl mb-6">
              <div className="flex items-start gap-3">
                <div className="bg-blue-100 p-2 rounded-lg flex-shrink-0">
                  <User size={18} />
                </div>
                <div>
                  <p className="font-bold text-sm mb-1">Faça login para gerenciar seus agendamentos</p>
                  <p className="text-blue-700 text-xs">
                    Você pode agendar sem fazer login, mas para visualizar e cancelar seus agendamentos depois, é necessário estar logado.
                    <button
                      type="button"
                      onClick={() => navigate('/login')}
                      className="underline font-semibold ml-1 hover:text-blue-900 transition-colors"
                    >
                      Clique aqui para fazer login
                    </button>
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-6 lg:p-8 border border-white/20">
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Nome Completo
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                  <input
                    type="text"
                    required
                    disabled={!acceptingBookings}
                    value={formData.client_name}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:ring-1 focus:ring-amber-600 focus:border-amber-600 transition-all outline-none bg-white disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    placeholder="Seu nome completo"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Telefone / WhatsApp
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                  <input
                    type="tel"
                    required
                    disabled={!acceptingBookings}
                    value={formData.client_phone}
                    onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:ring-1 focus:ring-amber-600 focus:border-amber-600 transition-all outline-none bg-white disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    placeholder="(00) 00000-0000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-2">
                  Serviços (selecione um ou mais)
                </label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {services.map((service) => (
                    <div
                      key={service.id}
                      onClick={() => acceptingBookings && toggleService(service.id)}
                      className={`p-3 border rounded-lg transition-all ${
                        !acceptingBookings
                          ? 'opacity-50 cursor-not-allowed'
                          : selectedServices.includes(service.id)
                          ? 'border-amber-600 bg-amber-50 cursor-pointer'
                          : 'border-zinc-300 hover:border-amber-400 cursor-pointer bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={selectedServices.includes(service.id)}
                          disabled={!acceptingBookings}
                          onChange={() => toggleService(service.id)}
                          className="w-4 h-4 accent-amber-600 cursor-pointer disabled:cursor-not-allowed"
                        />
                        <div className="flex-1">
                          <p className="font-semibold text-sm text-zinc-900">{service.name}</p>
                          <div className="flex items-center gap-2 text-xs text-zinc-600 mt-0.5">
                            <span className="font-semibold">R$ {service.price.toFixed(2)}</span>
                            <span className="text-zinc-400">•</span>
                            <span className="flex items-center gap-1">
                              <Clock size={12} />
                              {service.duration_minutes} min
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedServices.length > 0 && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="flex items-center gap-2 text-white font-semibold text-sm">
                      <DollarSign size={18} />
                      Valor Total:
                    </span>
                    <span className="text-2xl font-bold text-white">
                      R$ {totalAmount.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-zinc-400 text-xs pt-2 border-t border-zinc-800">
                    <Clock size={14} />
                    <span>Duração total: {calculateTotalDuration()} minutos</span>
                  </div>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Data
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input
                      type="date"
                      required
                      disabled={!acceptingBookings}
                      min={minDate}
                      value={formData.appointment_date}
                      onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:ring-1 focus:ring-amber-600 focus:border-amber-600 transition-all outline-none bg-white disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Horário
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input
                      type="time"
                      required
                      disabled={!acceptingBookings}
                      value={formData.appointment_time}
                      onChange={(e) => setFormData({ ...formData, appointment_time: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:ring-1 focus:ring-amber-600 focus:border-amber-600 transition-all outline-none bg-white disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Observações (opcional)
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 text-zinc-400" size={18} />
                  <textarea
                    disabled={!acceptingBookings}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:ring-1 focus:ring-amber-600 focus:border-amber-600 transition-all outline-none bg-white resize-none disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    rows={3}
                    placeholder="Alguma observação especial?"
                  />
                </div>
              </div>

              {activeSubscription && (
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="bg-amber-100 p-2 rounded-lg flex-shrink-0">
                      <CreditCard size={18} className="text-amber-700" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-sm text-zinc-900 mb-1">Assinatura Ativa</p>
                      <p className="text-xs text-zinc-700">
                        Plano: <span className="font-semibold capitalize">{activeSubscription.plan}</span>
                      </p>
                      <p className="text-xs text-zinc-700">
                        Agendamentos restantes: <span className="font-semibold">{activeSubscription.appointments_remaining}</span>
                      </p>
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useSubscription}
                      onChange={(e) => setUseSubscription(e.target.checked)}
                      disabled={!acceptingBookings || activeSubscription.appointments_remaining === 0}
                      className="w-4 h-4 accent-amber-600 cursor-pointer disabled:cursor-not-allowed"
                    />
                    <span className="text-sm font-semibold text-zinc-900">
                      Usar assinatura para este agendamento
                    </span>
                  </label>

                  {useSubscription && (
                    <div className="mt-3 pt-3 border-t border-amber-200">
                      <p className="text-xs text-green-700 font-semibold">
                        ✓ Este agendamento será gratuito (coberto pela assinatura)
                      </p>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={!acceptingBookings || loading || selectedServices.length === 0}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold px-6 py-3 rounded-lg text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {loading ? 'Agendando...' : !acceptingBookings ? 'Agendamentos Bloqueados' : 'Confirmar Agendamento'}
              </button>
            </div>
          </form>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-5 border border-white/20 sticky top-4">
              <div className="flex items-center gap-2 mb-5">
                <Calendar className="text-zinc-600" size={20} />
                <h3 className="text-base font-bold text-zinc-900">Agendamentos de Hoje</h3>
              </div>

              {todayAppointments.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="mx-auto text-zinc-300 mb-3" size={40} />
                  <p className="text-zinc-500 font-medium text-sm">Nenhum agendamento hoje</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[600px] overflow-y-auto">
                  {todayAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="bg-white border border-zinc-200 rounded-lg p-3.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="bg-amber-100 text-amber-700 rounded-lg p-2 flex-shrink-0">
                          <Clock size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-zinc-900 text-base">
                            {appointment.appointment_time.slice(0, 5)}
                          </p>
                          <p className="font-semibold text-sm text-zinc-700 truncate">
                            {appointment.client_name}
                          </p>
                          <div className="mt-2 space-y-1">
                            {appointment.appointment_services?.map((as, idx) => (
                              <p key={idx} className="text-xs text-zinc-600 flex items-center gap-1.5">
                                <span className="w-1 h-1 bg-amber-600 rounded-full"></span>
                                {as.services?.name}
                              </p>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
