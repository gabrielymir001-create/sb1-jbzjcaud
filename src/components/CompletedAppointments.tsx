import { Calendar, Clock, Phone, DollarSign, FileText, CheckCircle, Banknote, Smartphone, Trash2, CreditCard } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Service } from '../types';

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
  subscription_id: string | null;
  services: Service[];
}

interface Props {
  appointments: AppointmentWithServices[];
  onUpdate?: () => void;
}

export default function CompletedAppointments({ appointments, onUpdate }: Props) {
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (appointmentId: string) => {
    if (!confirm('Tem certeza que deseja excluir este agendamento?')) {
      return;
    }

    setDeleting(appointmentId);
    try {
      const { error: servicesError } = await supabase
        .from('appointment_services')
        .delete()
        .eq('appointment_id', appointmentId);

      if (servicesError) throw servicesError;

      const { error: appointmentError } = await supabase
        .from('appointments')
        .delete()
        .eq('id', appointmentId);

      if (appointmentError) throw appointmentError;

      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error deleting appointment:', error);
      alert('Erro ao excluir agendamento');
    } finally {
      setDeleting(null);
    }
  };
  if (appointments.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="bg-zinc-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
          <CheckCircle className="text-zinc-400" size={32} />
        </div>
        <p className="text-zinc-600 font-medium">Nenhum agendamento concluído</p>
        <p className="text-zinc-500 text-sm mt-1">Os agendamentos concluídos aparecerão aqui</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {appointments.map((appointment) => (
        <div
          key={appointment.id}
          className="bg-white rounded-xl p-5 border border-zinc-200"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-4 border-b border-zinc-200">
            <div>
              <h3 className="text-lg font-bold text-zinc-900 mb-2">{appointment.client_name}</h3>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-green-100 text-green-700">
                  <CheckCircle size={12} />
                  Concluído
                </span>
                {appointment.subscription_id && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-gradient-to-r from-amber-100 to-amber-50 text-amber-800 border border-amber-200">
                    <CreditCard size={12} />
                    Assinatura
                  </span>
                )}
                {appointment.payment_method && (
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                    appointment.payment_method === 'pix'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-green-100 text-green-700'
                  }`}>
                    {appointment.payment_method === 'pix' ? (
                      <>
                        <Smartphone size={12} />
                        PIX
                      </>
                    ) : (
                      <>
                        <Banknote size={12} />
                        Dinheiro
                      </>
                    )}
                  </span>
                )}
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-zinc-500 mb-0.5">Concluído em</p>
              <p className="text-sm font-semibold text-zinc-700">
                {appointment.completed_at
                  ? new Date(appointment.completed_at).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '-'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            <div className="flex items-center gap-2 bg-zinc-50 rounded-lg p-3">
              <div className="bg-zinc-200 p-1.5 rounded">
                <Calendar size={14} className="text-zinc-600" />
              </div>
              <div>
                <p className="text-xs text-zinc-500 font-medium">Data</p>
                <p className="text-xs text-zinc-900 font-semibold">
                  {new Date(appointment.appointment_date + 'T00:00:00').toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-zinc-50 rounded-lg p-3">
              <div className="bg-zinc-200 p-1.5 rounded">
                <Clock size={14} className="text-zinc-600" />
              </div>
              <div>
                <p className="text-xs text-zinc-500 font-medium">Horário</p>
                <p className="text-xs text-zinc-900 font-semibold">{appointment.appointment_time}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-zinc-50 rounded-lg p-3">
              <div className="bg-zinc-200 p-1.5 rounded">
                <Phone size={14} className="text-zinc-600" />
              </div>
              <div>
                <p className="text-xs text-zinc-500 font-medium">Telefone</p>
                <p className="text-xs text-zinc-900 font-semibold">{appointment.client_phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-zinc-900 rounded-lg p-3">
              <div className="bg-white/20 p-1.5 rounded">
                <DollarSign size={14} className="text-white" />
              </div>
              <div>
                <p className="text-xs text-zinc-400 font-medium">Valor</p>
                <p className="text-xs text-white font-bold">R$ {appointment.total_amount.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-xs font-semibold text-zinc-600 mb-2">Serviços:</p>
            <div className="flex flex-wrap gap-1.5">
              {appointment.services.map((service) => (
                <span
                  key={service.id}
                  className="bg-zinc-100 text-zinc-700 px-2.5 py-1 rounded-md text-xs font-medium"
                >
                  {service.name}
                </span>
              ))}
            </div>
          </div>

          {appointment.notes && (
            <div className="bg-zinc-50 rounded-lg p-3 border border-zinc-200 mb-4">
              <div className="flex items-start gap-2">
                <FileText size={14} className="text-zinc-500 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-zinc-600 mb-0.5">Observações:</p>
                  <p className="text-xs text-zinc-600">{appointment.notes}</p>
                </div>
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-zinc-200">
            <button
              onClick={() => handleDelete(appointment.id)}
              disabled={deleting === appointment.id}
              className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              <Trash2 size={16} />
              {deleting === appointment.id ? 'Excluindo...' : 'Excluir Agendamento'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
