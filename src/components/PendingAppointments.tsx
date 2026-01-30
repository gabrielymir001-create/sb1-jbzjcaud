import { useState } from 'react';
import { Calendar, Clock, User, Phone, FileText, Edit2, Trash2, DollarSign, X, CheckCircle, Banknote, Smartphone, CreditCard } from 'lucide-react';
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
  services: Service[];
  onUpdate: () => void;
}

export default function PendingAppointments({ appointments, services, onUpdate }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'cash'>('pix');
  const [editForm, setEditForm] = useState({
    appointment_date: '',
    appointment_time: '',
    status: '',
    selectedServices: [] as string[],
  });

  const startEdit = (appointment: AppointmentWithServices) => {
    setEditingId(appointment.id);
    setEditForm({
      appointment_date: appointment.appointment_date,
      appointment_time: appointment.appointment_time,
      status: appointment.status,
      selectedServices: appointment.services.map(s => s.id),
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({
      appointment_date: '',
      appointment_time: '',
      status: '',
      selectedServices: [],
    });
  };

  const toggleService = (serviceId: string) => {
    setEditForm(prev => ({
      ...prev,
      selectedServices: prev.selectedServices.includes(serviceId)
        ? prev.selectedServices.filter(id => id !== serviceId)
        : [...prev.selectedServices, serviceId],
    }));
  };

  const calculateTotal = (serviceIds: string[]) => {
    return serviceIds.reduce((total, serviceId) => {
      const service = services.find(s => s.id === serviceId);
      return total + (service?.price || 0);
    }, 0);
  };

  const saveEdit = async (appointmentId: string) => {
    try {
      const totalAmount = calculateTotal(editForm.selectedServices);

      const { error: updateError } = await supabase
        .from('appointments')
        .update({
          appointment_date: editForm.appointment_date,
          appointment_time: editForm.appointment_time,
          status: editForm.status,
        })
        .eq('id', appointmentId);

      if (updateError) throw updateError;

      await supabase
        .from('appointment_services')
        .delete()
        .eq('appointment_id', appointmentId);

      const appointmentServices = editForm.selectedServices.map(serviceId => ({
        appointment_id: appointmentId,
        service_id: serviceId,
      }));

      const { error: servicesError } = await supabase
        .from('appointment_services')
        .insert(appointmentServices);

      if (servicesError) throw servicesError;

      cancelEdit();
      onUpdate();
    } catch (error) {
      console.error('Error updating appointment:', error);
      alert('Erro ao atualizar agendamento');
    }
  };

  const deleteAppointment = async (appointmentId: string) => {
    if (!confirm('Tem certeza que deseja excluir este agendamento?')) return;

    try {
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', appointmentId);

      if (error) throw error;
      onUpdate();
    } catch (error) {
      console.error('Error deleting appointment:', error);
      alert('Erro ao excluir agendamento');
    }
  };

  const completeAppointment = async (appointmentId: string, isSubscription: boolean = false) => {
    setIsCompleting(true);
    try {
      const { error } = await supabase
        .from('appointments')
        .update({
          status: 'completed',
          payment_method: isSubscription ? null : paymentMethod,
          completed_at: new Date().toISOString(),
        })
        .eq('id', appointmentId);

      if (error) throw error;

      setCompletingId(null);
      setPaymentMethod('pix');
      await onUpdate();
    } catch (error) {
      console.error('Error completing appointment:', error);
      alert('Erro ao concluir agendamento');
    } finally {
      setIsCompleting(false);
    }
  };

  if (appointments.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="bg-zinc-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Calendar className="text-zinc-400" size={40} />
        </div>
        <p className="text-zinc-600 text-xl font-medium">Nenhum agendamento pendente</p>
        <p className="text-zinc-500 text-sm mt-2">Todos os agendamentos foram concluídos</p>
      </div>
    );
  }

  return (
    <div className="grid gap-8">
      {appointments.map((appointment) => (
        <div
          key={appointment.id}
          className="bg-gradient-to-br from-white to-zinc-50 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-8 border-2 border-zinc-100"
        >
          {editingId === appointment.id ? (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-6 pb-6 border-b-2 border-zinc-100">
                <div>
                  <h3 className="text-2xl font-bold text-zinc-900">Editando Agendamento</h3>
                  <p className="text-zinc-500 text-sm mt-1">Faça as alterações necessárias</p>
                </div>
                <button
                  onClick={cancelEdit}
                  className="text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 p-2 rounded-xl transition-all duration-300"
                >
                  <X size={28} />
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-zinc-700 mb-3">Data</label>
                  <input
                    type="date"
                    value={editForm.appointment_date}
                    onChange={(e) => setEditForm({ ...editForm, appointment_date: e.target.value })}
                    className="w-full px-4 py-3.5 border-2 border-zinc-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-zinc-700 mb-3">Horário</label>
                  <input
                    type="time"
                    value={editForm.appointment_time}
                    onChange={(e) => setEditForm({ ...editForm, appointment_time: e.target.value })}
                    className="w-full px-4 py-3.5 border-2 border-zinc-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-zinc-700 mb-2">Serviços</label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {services.map((service) => (
                    <div
                      key={service.id}
                      onClick={() => toggleService(service.id)}
                      className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                        editForm.selectedServices.includes(service.id)
                          ? 'border-amber-500 bg-amber-50'
                          : 'border-zinc-200 hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={editForm.selectedServices.includes(service.id)}
                          onChange={() => toggleService(service.id)}
                          className="w-4 h-4 accent-amber-500"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-zinc-900">{service.name}</p>
                          <p className="text-xs text-zinc-600">R$ {service.price.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-amber-50 border-2 border-amber-500 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-zinc-700">Valor Total:</span>
                  <span className="text-xl font-bold text-amber-600">
                    R$ {calculateTotal(editForm.selectedServices).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => saveEdit(appointment.id)}
                  disabled={editForm.selectedServices.length === 0}
                  className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold px-6 py-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                >
                  Salvar Alterações
                </button>
                <button
                  onClick={cancelEdit}
                  className="flex-1 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-bold px-6 py-4 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : completingId === appointment.id ? (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-6 pb-6 border-b-2 border-zinc-100">
                <div>
                  <h3 className="text-2xl font-bold text-zinc-900">Concluir Atendimento</h3>
                  <p className="text-zinc-500 text-sm mt-1">
                    {appointment.subscription_id ? 'Confirme a conclusão do atendimento' : 'Selecione a forma de pagamento'}
                  </p>
                </div>
                <button
                  onClick={() => setCompletingId(null)}
                  className="text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 p-2 rounded-xl transition-all duration-300"
                >
                  <X size={28} />
                </button>
              </div>

              <div className="text-center mb-6">
                <p className="text-zinc-700 text-lg mb-2">Cliente: <span className="font-bold">{appointment.client_name}</span></p>
                {appointment.subscription_id ? (
                  <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-100 to-amber-50 text-amber-800 border-2 border-amber-200 px-6 py-3 rounded-xl font-bold shadow-md">
                    <CreditCard size={20} />
                    <span>Pago via Assinatura</span>
                  </div>
                ) : (
                  <p className="text-amber-600 text-3xl font-bold">R$ {appointment.total_amount.toFixed(2)}</p>
                )}
              </div>

              {!appointment.subscription_id && (
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setPaymentMethod('pix')}
                    disabled={isCompleting}
                    className={`p-6 rounded-xl border-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                      paymentMethod === 'pix'
                        ? 'border-amber-500 bg-amber-50 shadow-lg'
                        : 'border-zinc-200 hover:border-amber-300'
                    }`}
                  >
                    <Smartphone className={`mx-auto mb-3 ${paymentMethod === 'pix' ? 'text-amber-600' : 'text-zinc-400'}`} size={40} />
                    <p className={`font-bold ${paymentMethod === 'pix' ? 'text-amber-600' : 'text-zinc-700'}`}>PIX</p>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    disabled={isCompleting}
                    className={`p-6 rounded-xl border-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                      paymentMethod === 'cash'
                        ? 'border-amber-500 bg-amber-50 shadow-lg'
                        : 'border-zinc-200 hover:border-amber-300'
                    }`}
                  >
                    <Banknote className={`mx-auto mb-3 ${paymentMethod === 'cash' ? 'text-amber-600' : 'text-zinc-400'}`} size={40} />
                    <p className={`font-bold ${paymentMethod === 'cash' ? 'text-amber-600' : 'text-zinc-700'}`}>Dinheiro</p>
                  </button>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => completeAppointment(appointment.id, !!appointment.subscription_id)}
                  disabled={isCompleting}
                  className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold px-6 py-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {isCompleting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                      Concluindo...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={22} />
                      Confirmar Conclusão
                    </>
                  )}
                </button>
                <button
                  onClick={() => setCompletingId(null)}
                  disabled={isCompleting}
                  className="flex-1 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-bold px-6 py-4 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-start mb-6 pb-6 border-b-2 border-zinc-100">
                <div>
                  <h3 className="text-2xl font-bold text-zinc-900 mb-3">{appointment.client_name}</h3>
                  <div className="flex items-center gap-2">
                    <span className="inline-block px-4 py-2 rounded-xl text-sm font-bold bg-yellow-100 text-yellow-800 shadow-sm">
                      Pendente
                    </span>
                    {appointment.subscription_id && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-100 to-amber-50 text-amber-800 border-2 border-amber-200 shadow-sm">
                        <CreditCard size={14} />
                        Assinatura
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setCompletingId(appointment.id)}
                    className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white p-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    <CheckCircle size={22} />
                  </button>
                  <button
                    onClick={() => startEdit(appointment)}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white p-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    <Edit2 size={22} />
                  </button>
                  <button
                    onClick={() => deleteAppointment(appointment.id)}
                    className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white p-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    <Trash2 size={22} />
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="flex items-center gap-3 bg-zinc-50 rounded-xl p-4">
                  <div className="bg-amber-100 p-3 rounded-lg">
                    <Calendar size={20} className="text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500 font-medium mb-1">Data</p>
                    <p className="text-zinc-900 font-bold">{new Date(appointment.appointment_date + 'T00:00:00').toLocaleDateString('pt-BR')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-zinc-50 rounded-xl p-4">
                  <div className="bg-amber-100 p-3 rounded-lg">
                    <Clock size={20} className="text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500 font-medium mb-1">Horário</p>
                    <p className="text-zinc-900 font-bold">{appointment.appointment_time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-zinc-50 rounded-xl p-4">
                  <div className="bg-amber-100 p-3 rounded-lg">
                    <Phone size={20} className="text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500 font-medium mb-1">Telefone</p>
                    <p className="text-zinc-900 font-bold">{appointment.client_phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl p-4 border-2 border-amber-200">
                  <div className="bg-amber-200 p-3 rounded-lg">
                    <DollarSign size={20} className="text-amber-700" />
                  </div>
                  <div>
                    <p className="text-xs text-amber-700 font-medium mb-1">Valor Total</p>
                    <p className="text-amber-900 font-bold text-lg">R$ {appointment.total_amount.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-sm font-bold text-zinc-700 mb-3">Serviços Contratados:</p>
                <div className="flex flex-wrap gap-3">
                  {appointment.services.map((service) => (
                    <span
                      key={service.id}
                      className="bg-gradient-to-r from-amber-100 to-amber-50 text-amber-800 px-4 py-2 rounded-xl text-sm font-bold border-2 border-amber-200 shadow-sm"
                    >
                      {service.name}
                    </span>
                  ))}
                </div>
              </div>

              {appointment.notes && (
                <div className="bg-gradient-to-r from-zinc-50 to-zinc-100 rounded-xl p-5 border-2 border-zinc-200">
                  <div className="flex items-start gap-3">
                    <div className="bg-amber-100 p-2 rounded-lg">
                      <FileText size={20} className="text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-zinc-700 mb-1">Observações:</p>
                      <p className="text-sm text-zinc-600 leading-relaxed">{appointment.notes}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
