import { useState, useEffect } from 'react';
import { Calendar, Lock, Unlock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Service } from '../types';
import BlockedTimesManager from './BlockedTimesManager';
import PendingAppointments from './PendingAppointments';
import CompletedAppointments from './CompletedAppointments';
import FinancialManagement from './FinancialManagement';
import SubscriptionsManager from './SubscriptionsManager';

interface AppointmentWithServices {
  id: string;
  client_name: string;
  client_phone: string;
  appointment_date: string;
  appointment_time: string;
  status: 'pending' | 'completed' | 'cancelled';
  payment_method: 'pix' | 'cash' | null;
  completed_at: string | null;
  notes: string | null;
  total_amount: number;
  created_at: string;
  services: Service[];
}

type TabType = 'pending' | 'completed' | 'financial' | 'subscriptions';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('pending');
  const [appointments, setAppointments] = useState<AppointmentWithServices[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [acceptingBookings, setAcceptingBookings] = useState(true);
  const [settingsId, setSettingsId] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const { data: settingsData } = await supabase
        .from('barbershop_settings')
        .select('*')
        .maybeSingle();

      if (settingsData) {
        setAcceptingBookings(settingsData.accepting_bookings);
        setSettingsId(settingsData.id);
      }

      const { data: servicesData } = await supabase
        .from('services')
        .select('*')
        .order('price', { ascending: true });
      setServices(servicesData || []);

      const { data: appointmentsData } = await supabase
        .from('appointments')
        .select('*')
        .order('appointment_date', { ascending: false })
        .order('appointment_time', { ascending: false });

      if (appointmentsData) {
        const appointmentsWithServices = await Promise.all(
          appointmentsData.map(async (apt) => {
            const { data: aptServices } = await supabase
              .from('appointment_services')
              .select('service_id')
              .eq('appointment_id', apt.id);

            const serviceIds = aptServices?.map(s => s.service_id) || [];
            const aptServiceDetails = servicesData?.filter(s => serviceIds.includes(s.id)) || [];

            const totalAmount = aptServiceDetails.reduce((sum, service) => sum + service.price, 0);

            return {
              ...apt,
              services: aptServiceDetails,
              total_amount: totalAmount,
            };
          })
        );
        setAppointments(appointmentsWithServices);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleBookings = async () => {
    try {
      const newValue = !acceptingBookings;
      const { error } = await supabase
        .from('barbershop_settings')
        .update({
          accepting_bookings: newValue,
          updated_at: new Date().toISOString()
        })
        .eq('id', settingsId);

      if (error) throw error;
      setAcceptingBookings(newValue);
    } catch (error) {
      console.error('Error updating settings:', error);
      alert('Erro ao atualizar configurações');
    }
  };

  const pendingAppointments = appointments.filter(apt => apt.status === 'pending');
  const completedAppointments = appointments.filter(apt => apt.status === 'completed');

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-amber-500 mx-auto mb-4"></div>
          <p className="text-zinc-600 text-xl font-medium">Carregando agendamentos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="mb-8">
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-zinc-200">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 mb-2">Painel Administrativo</h1>
                <p className="text-zinc-600">Gerencie agendamentos e finanças da barbearia</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 bg-zinc-100 rounded-lg px-4 py-2.5 border border-zinc-200">
                  <Calendar className="text-zinc-600" size={18} />
                  <span className="text-zinc-900 font-semibold text-sm">{pendingAppointments.length} pendentes</span>
                </div>
                <button
                  onClick={toggleBookings}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-sm transition-all ${
                    acceptingBookings
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  {acceptingBookings ? (
                    <>
                      <Unlock size={16} />
                      <span>Aberto</span>
                    </>
                  ) : (
                    <>
                      <Lock size={16} />
                      <span>Fechado</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <BlockedTimesManager />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden">
          <div className="flex flex-col sm:flex-row border-b border-zinc-200">
            <button
              onClick={() => setActiveTab('pending')}
              className={`flex-1 px-4 sm:px-6 py-4 font-semibold text-sm sm:text-base transition-all relative ${
                activeTab === 'pending'
                  ? 'text-amber-600 bg-amber-50'
                  : 'text-zinc-600 hover:bg-zinc-50'
              }`}
            >
              <span className="block sm:inline">Pendentes</span>
              {pendingAppointments.length > 0 && (
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-bold ${
                  activeTab === 'pending' ? 'bg-amber-600 text-white' : 'bg-zinc-200 text-zinc-700'
                }`}>
                  {pendingAppointments.length}
                </span>
              )}
              {activeTab === 'pending' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`flex-1 px-4 sm:px-6 py-4 font-semibold text-sm sm:text-base transition-all relative ${
                activeTab === 'completed'
                  ? 'text-amber-600 bg-amber-50'
                  : 'text-zinc-600 hover:bg-zinc-50'
              }`}
            >
              <span className="block sm:inline">Concluídos</span>
              {completedAppointments.length > 0 && (
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-bold ${
                  activeTab === 'completed' ? 'bg-amber-600 text-white' : 'bg-zinc-200 text-zinc-700'
                }`}>
                  {completedAppointments.length}
                </span>
              )}
              {activeTab === 'completed' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('financial')}
              className={`flex-1 px-4 sm:px-6 py-4 font-semibold text-sm sm:text-base transition-all relative ${
                activeTab === 'financial'
                  ? 'text-amber-600 bg-amber-50'
                  : 'text-zinc-600 hover:bg-zinc-50'
              }`}
            >
              <span className="block sm:inline">Financeiro</span>
              {activeTab === 'financial' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('subscriptions')}
              className={`flex-1 px-4 sm:px-6 py-4 font-semibold text-sm sm:text-base transition-all relative ${
                activeTab === 'subscriptions'
                  ? 'text-amber-600 bg-amber-50'
                  : 'text-zinc-600 hover:bg-zinc-50'
              }`}
            >
              <span className="block sm:inline">Assinaturas</span>
              {activeTab === 'subscriptions' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600"></div>
              )}
            </button>
          </div>

          <div className="p-4 sm:p-6">
            {activeTab === 'pending' && (
              <PendingAppointments
                appointments={pendingAppointments}
                services={services}
                onUpdate={loadData}
              />
            )}
            {activeTab === 'completed' && (
              <CompletedAppointments
                appointments={completedAppointments}
                onUpdate={loadData}
              />
            )}
            {activeTab === 'financial' && (
              <FinancialManagement
                appointments={completedAppointments}
              />
            )}
            {activeTab === 'subscriptions' && (
              <SubscriptionsManager />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
