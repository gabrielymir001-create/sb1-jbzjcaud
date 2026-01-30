import { useState, useEffect } from 'react';
import { X, Calendar, Clock, CreditCard, Users, Eye, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Subscription {
  id: string;
  user_id: string;
  plan: 'cabelo' | 'combo_basico' | 'combo_extra' | 'combo_premium' | 'mensal' | 'trimestral' | 'semestral' | 'anual';
  status: 'pending' | 'active' | 'cancelled' | 'expired';
  start_date: string | null;
  end_date: string | null;
  appointments_remaining: number;
  appointments_total: number;
  price_paid: number;
  client_name: string | null;
  created_at: string;
  updated_at: string;
  user_profiles?: {
    email: string;
    phone: string;
    cpf: string;
  };
}

const PLAN_CONFIG: Record<string, { name: string; durationDays: number }> = {
  cabelo: { name: 'Plano Cabelo', durationDays: 30 },
  combo_basico: { name: 'Combo Básico', durationDays: 30 },
  combo_extra: { name: 'Combo Extra', durationDays: 30 },
  combo_premium: { name: 'Combo Premium', durationDays: 30 },
  mensal: { name: 'Mensal', durationDays: 30 },
  trimestral: { name: 'Trimestral', durationDays: 90 },
  semestral: { name: 'Semestral', durationDays: 180 },
  anual: { name: 'Anual', durationDays: 365 },
};

export default function SubscriptionsManager() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const { data: subsData, error: subsError } = await supabase
        .from('subscriptions')
        .select('*')
        .order('created_at', { ascending: false });

      if (subsError) throw subsError;

      if (subsData && subsData.length > 0) {
        const userIds = [...new Set(subsData.map(s => s.user_id))];
        const { data: profilesData } = await supabase
          .from('user_profiles')
          .select('id, email, phone, cpf')
          .in('id', userIds);

        const profilesMap = new Map(profilesData?.map(p => [p.id, p]) || []);

        const subsWithProfiles = subsData.map(sub => ({
          ...sub,
          user_profiles: profilesMap.get(sub.user_id) || null,
        }));

        setSubscriptions(subsWithProfiles);
      } else {
        setSubscriptions([]);
      }
    } catch (error) {
      console.error('Error loading subscriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const confirmPayment = async (subscription: Subscription) => {
    try {
      const config = PLAN_CONFIG[subscription.plan];
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + config.durationDays);

      const appointmentsCount = subscription.appointments_total || 4;

      const { error } = await supabase
        .from('subscriptions')
        .update({
          status: 'active',
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString(),
          appointments_remaining: appointmentsCount,
          appointments_total: appointmentsCount,
          updated_at: new Date().toISOString(),
        })
        .eq('id', subscription.id);

      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error confirming payment:', error);
      alert('Erro ao confirmar pagamento');
    }
  };

  const rejectSubscription = async (id: string) => {
    if (!confirm('Tem certeza que deseja rejeitar esta solicitação?')) return;

    try {
      const { error } = await supabase
        .from('subscriptions')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error rejecting subscription:', error);
      alert('Erro ao rejeitar solicitação');
    }
  };

  const cancelSubscription = async (id: string) => {
    if (!confirm('Tem certeza que deseja cancelar esta assinatura?')) return;

    try {
      const { error } = await supabase
        .from('subscriptions')
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      alert('Erro ao cancelar assinatura');
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-amber-100 text-amber-800 border-amber-200',
      active: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
      expired: 'bg-zinc-100 text-zinc-800 border-zinc-200',
    };
    const labels: Record<string, string> = {
      pending: 'Aguardando Pagamento',
      active: 'Ativa',
      cancelled: 'Cancelada',
      expired: 'Expirada',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const pendingSubscriptions = subscriptions.filter(s => s.status === 'pending');
  const activeSubscriptions = subscriptions.filter(s => s.status === 'active');
  const inactiveSubscriptions = subscriptions.filter(s => s.status !== 'active' && s.status !== 'pending');

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Gerenciar Assinaturas</h2>
          <p className="text-zinc-600 mt-1">Confirme pagamentos e gerencie planos de assinatura</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-6 border border-amber-200">
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle className="text-amber-600" size={24} />
            <h3 className="font-semibold text-amber-900">Aguardando</h3>
          </div>
          <p className="text-3xl font-bold text-amber-700">{pendingSubscriptions.length}</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="text-green-600" size={24} />
            <h3 className="font-semibold text-green-900">Assinaturas Ativas</h3>
          </div>
          <p className="text-3xl font-bold text-green-700">{activeSubscriptions.length}</p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
          <div className="flex items-center gap-3 mb-2">
            <CreditCard className="text-blue-600" size={24} />
            <h3 className="font-semibold text-blue-900">Receita Mensal</h3>
          </div>
          <p className="text-3xl font-bold text-blue-700">
            {formatCurrency(activeSubscriptions.reduce((sum, s) => sum + s.price_paid, 0))}
          </p>
        </div>

        <div className="bg-gradient-to-br from-zinc-50 to-zinc-100 rounded-xl p-6 border border-zinc-200">
          <div className="flex items-center gap-3 mb-2">
            <Users className="text-zinc-600" size={24} />
            <h3 className="font-semibold text-zinc-900">Total de Clientes</h3>
          </div>
          <p className="text-3xl font-bold text-zinc-700">
            {new Set(subscriptions.map(s => s.user_id)).size}
          </p>
        </div>
      </div>

      {pendingSubscriptions.length > 0 && (
        <div className="bg-white rounded-xl border-2 border-amber-300 overflow-hidden">
          <div className="p-4 bg-amber-50 border-b border-amber-200 flex items-center gap-2">
            <AlertCircle className="text-amber-600" size={20} />
            <h3 className="font-semibold text-amber-900">Solicitações Aguardando Confirmação de Pagamento</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Cliente</th>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Plano</th>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Valor</th>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Data Solicitação</th>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {pendingSubscriptions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-amber-50 transition-colors">
                    <td className="p-4">
                      <div className="font-medium text-zinc-900">{sub.client_name || '-'}</div>
                      <div className="text-sm text-zinc-600">{sub.user_profiles?.email}</div>
                      <div className="text-sm text-zinc-500">{sub.user_profiles?.phone}</div>
                    </td>
                    <td className="p-4">
                      <span className="font-medium text-zinc-900">{PLAN_CONFIG[sub.plan]?.name || sub.plan}</span>
                    </td>
                    <td className="p-4">
                      <span className="font-bold text-amber-600">{formatCurrency(sub.price_paid)}</span>
                    </td>
                    <td className="p-4 text-zinc-900">{formatDate(sub.created_at)}</td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => confirmPayment(sub)}
                          className="inline-flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors"
                        >
                          <CheckCircle size={16} />
                          Confirmar
                        </button>
                        <button
                          onClick={() => rejectSubscription(sub.id)}
                          className="inline-flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors"
                        >
                          <XCircle size={16} />
                          Rejeitar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
        <div className="p-4 bg-zinc-50 border-b border-zinc-200">
          <h3 className="font-semibold text-zinc-900">Assinaturas Ativas</h3>
        </div>
        <div className="overflow-x-auto">
          {activeSubscriptions.length === 0 ? (
            <div className="text-center py-12">
              <Users className="mx-auto text-zinc-400 mb-3" size={48} />
              <p className="text-zinc-600">Nenhuma assinatura ativa</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Cliente</th>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Plano</th>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Validade</th>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Status</th>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {activeSubscriptions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="p-4">
                      <div className="font-medium text-zinc-900">{sub.client_name || sub.user_profiles?.email}</div>
                      <div className="text-sm text-zinc-600">{sub.user_profiles?.phone}</div>
                    </td>
                    <td className="p-4">
                      <span className="font-medium text-zinc-900">{PLAN_CONFIG[sub.plan]?.name || sub.plan}</span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-zinc-500" />
                        <span className="text-zinc-900">{formatDate(sub.end_date)}</span>
                      </div>
                    </td>
                    <td className="p-4">{getStatusBadge(sub.status)}</td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedSubscription(sub);
                            setShowDetailsModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => cancelSubscription(sub.id)}
                          className="text-red-600 hover:text-red-700 font-medium text-sm"
                        >
                          <XCircle size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {inactiveSubscriptions.length > 0 && (
        <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <div className="p-4 bg-zinc-50 border-b border-zinc-200">
            <h3 className="font-semibold text-zinc-900">Assinaturas Inativas</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Cliente</th>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Plano</th>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Período</th>
                  <th className="text-left p-4 text-sm font-semibold text-zinc-700">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {inactiveSubscriptions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="p-4">
                      <div className="font-medium text-zinc-900">{sub.client_name || sub.user_profiles?.email}</div>
                      <div className="text-sm text-zinc-600">{sub.user_profiles?.phone}</div>
                    </td>
                    <td className="p-4">
                      <span className="font-medium text-zinc-900">{PLAN_CONFIG[sub.plan]?.name || sub.plan}</span>
                    </td>
                    <td className="p-4 text-zinc-900">
                      {formatDate(sub.start_date)} - {formatDate(sub.end_date)}
                    </td>
                    <td className="p-4">{getStatusBadge(sub.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showDetailsModal && selectedSubscription && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-zinc-900">Detalhes da Assinatura</h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-zinc-400 hover:text-zinc-600"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-zinc-600">Cliente</label>
                <p className="text-zinc-900 font-medium">{selectedSubscription.client_name || selectedSubscription.user_profiles?.email}</p>
                <p className="text-sm text-zinc-600">{selectedSubscription.user_profiles?.phone}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-zinc-600">Plano</label>
                  <p className="text-zinc-900 font-medium">{PLAN_CONFIG[selectedSubscription.plan]?.name || selectedSubscription.plan}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-zinc-600">Status</label>
                  <div className="mt-1">{getStatusBadge(selectedSubscription.status)}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-zinc-600">Início</label>
                  <p className="text-zinc-900">{formatDate(selectedSubscription.start_date)}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-zinc-600">Término</label>
                  <p className="text-zinc-900">{formatDate(selectedSubscription.end_date)}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-zinc-600">Valor Pago</label>
                <p className="text-zinc-900 font-bold text-xl">
                  {formatCurrency(selectedSubscription.price_paid)}
                </p>
              </div>

              <div>
                <label className="text-sm font-semibold text-zinc-600">Criada em</label>
                <p className="text-zinc-900">{formatDate(selectedSubscription.created_at)}</p>
              </div>
            </div>

            <button
              onClick={() => setShowDetailsModal(false)}
              className="w-full mt-6 px-4 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold transition-all"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
