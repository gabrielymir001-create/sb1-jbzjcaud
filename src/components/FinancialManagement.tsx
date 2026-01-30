import { DollarSign, TrendingUp, Banknote, Smartphone, Calendar, PieChart } from 'lucide-react';
import { useMemo, useState } from 'react';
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
  services: Service[];
}

interface Props {
  appointments: AppointmentWithServices[];
}

export default function FinancialManagement({ appointments }: Props) {
  const [filterPeriod, setFilterPeriod] = useState<'all' | 'today' | 'week' | 'month'>('all');

  const filteredAppointments = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    return appointments.filter(apt => {
      if (!apt.completed_at) return false;
      const completedDate = new Date(apt.completed_at);

      switch (filterPeriod) {
        case 'today':
          return completedDate >= today;
        case 'week':
          return completedDate >= weekAgo;
        case 'month':
          return completedDate >= monthAgo;
        default:
          return true;
      }
    });
  }, [appointments, filterPeriod]);

  const statistics = useMemo(() => {
    const pixPayments = filteredAppointments.filter(apt => apt.payment_method === 'pix');
    const cashPayments = filteredAppointments.filter(apt => apt.payment_method === 'cash');

    const pixTotal = pixPayments.reduce((sum, apt) => sum + apt.total_amount, 0);
    const cashTotal = cashPayments.reduce((sum, apt) => sum + apt.total_amount, 0);
    const total = pixTotal + cashTotal;

    return {
      total,
      pixTotal,
      cashTotal,
      pixCount: pixPayments.length,
      cashCount: cashPayments.length,
      totalCount: filteredAppointments.length,
      pixPercentage: total > 0 ? (pixTotal / total) * 100 : 0,
      cashPercentage: total > 0 ? (cashTotal / total) * 100 : 0,
    };
  }, [filteredAppointments]);

  const getPeriodText = () => {
    switch (filterPeriod) {
      case 'today':
        return 'Hoje';
      case 'week':
        return 'Últimos 7 dias';
      case 'month':
        return 'Últimos 30 dias';
      default:
        return 'Todo período';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 mb-1">Gestão Financeira</h2>
          <p className="text-sm text-zinc-600">Acompanhe os recebimentos</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterPeriod('today')}
            className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-all ${
              filterPeriod === 'today'
                ? 'bg-amber-600 text-white'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            Hoje
          </button>
          <button
            onClick={() => setFilterPeriod('week')}
            className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-all ${
              filterPeriod === 'week'
                ? 'bg-amber-600 text-white'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            7 Dias
          </button>
          <button
            onClick={() => setFilterPeriod('month')}
            className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-all ${
              filterPeriod === 'month'
                ? 'bg-amber-600 text-white'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            30 Dias
          </button>
          <button
            onClick={() => setFilterPeriod('all')}
            className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-all ${
              filterPeriod === 'all'
                ? 'bg-amber-600 text-white'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            Tudo
          </button>
        </div>
      </div>

      <div className="bg-zinc-900 rounded-xl p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-zinc-400 text-sm font-medium mb-1">{getPeriodText()}</p>
            <p className="text-3xl sm:text-4xl font-bold mb-3">R$ {statistics.total.toFixed(2)}</p>
            <div className="flex items-center gap-2 text-zinc-400">
              <TrendingUp size={16} />
              <p className="text-sm">{statistics.totalCount} atendimentos</p>
            </div>
          </div>
          <div className="bg-white/10 p-3 rounded-lg">
            <DollarSign className="text-white" size={24} />
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-5 border border-zinc-200">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2.5 rounded-lg">
                <Smartphone className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="text-xs font-medium text-zinc-600 mb-0.5">PIX</p>
                <p className="text-2xl font-bold text-zinc-900">R$ {statistics.pixTotal.toFixed(2)}</p>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-600">{statistics.pixCount} transações</span>
              <span className="text-zinc-900 font-bold">{statistics.pixPercentage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-zinc-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-blue-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${statistics.pixPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-zinc-200">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2.5 rounded-lg">
                <Banknote className="text-green-600" size={20} />
              </div>
              <div>
                <p className="text-xs font-medium text-zinc-600 mb-0.5">Dinheiro</p>
                <p className="text-2xl font-bold text-zinc-900">R$ {statistics.cashTotal.toFixed(2)}</p>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-600">{statistics.cashCount} transações</span>
              <span className="text-zinc-900 font-bold">{statistics.cashPercentage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-zinc-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-green-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${statistics.cashPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-zinc-200">
          <div className="bg-zinc-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
            <PieChart className="text-zinc-400" size={32} />
          </div>
          <p className="text-zinc-600 font-medium">Nenhum recebimento no período</p>
          <p className="text-zinc-500 text-sm mt-1">Dados aparecerão quando houver atendimentos</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl p-5 border border-zinc-200">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="text-zinc-600" size={18} />
            <h3 className="text-base font-bold text-zinc-900">Histórico de Recebimentos</h3>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex items-center justify-between p-3 bg-zinc-50 rounded-lg hover:bg-zinc-100 transition-all"
              >
                <div className="flex items-center gap-2.5">
                  {appointment.payment_method === 'pix' ? (
                    <div className="bg-blue-100 p-1.5 rounded">
                      <Smartphone className="text-blue-600" size={16} />
                    </div>
                  ) : (
                    <div className="bg-green-100 p-1.5 rounded">
                      <Banknote className="text-green-600" size={16} />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-sm text-zinc-900">{appointment.client_name}</p>
                    <p className="text-xs text-zinc-500">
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
                <div className="text-right">
                  <p className="font-bold text-sm text-zinc-900">R$ {appointment.total_amount.toFixed(2)}</p>
                  <p className={`text-xs font-semibold ${
                    appointment.payment_method === 'pix' ? 'text-blue-600' : 'text-green-600'
                  }`}>
                    {appointment.payment_method === 'pix' ? 'PIX' : 'Dinheiro'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
