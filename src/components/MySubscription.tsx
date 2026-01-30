import { useState, useEffect } from 'react';
import { CreditCard, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Subscription {
  id: string;
  plan: string;
  status: string;
  start_date: string | null;
  end_date: string | null;
  client_name: string | null;
  price_paid: number;
  remaining_appointments: number;
}

const PLAN_CONFIG: Record<string, { name: string; description: string }> = {
  cabelo: { name: 'Plano Cabelo', description: 'Corte à vontade' },
  combo_basico: { name: 'Combo Básico', description: '4 cortes, combo depilação, hidratação, sobrancelha' },
  combo_extra: { name: 'Combo Extra', description: '4 cortes, limpeza de pele, selagem, sobrancelha' },
  combo_premium: { name: 'Combo Premium', description: '4 cortes, 4 barbas, limpeza de pele, hidratação no cabelo, sobrancelha' },
};

export default function MySubscription() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadSubscription();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadSubscription = async () => {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user?.id)
        .in('status', ['active', 'pending'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      setSubscription(data);
    } catch (error) {
      console.error('Error loading subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  if (loading || !user) return null;

  if (!subscription) return null;

  return (
    <section className="py-16 bg-gradient-to-br from-amber-50 to-white">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-amber-100 rounded-full px-5 py-2 mb-4">
              <CreditCard className="text-amber-600" size={18} />
              <span className="text-amber-600 font-semibold text-sm">Minha Assinatura</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900">
              {PLAN_CONFIG[subscription.plan]?.name || subscription.plan}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 border border-zinc-200">
            {subscription.status === 'pending' ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="text-amber-600" size={32} />
                </div>
                <h3 className="text-xl font-bold text-zinc-900 mb-2">Aguardando Confirmacao</h3>
                <p className="text-zinc-600 mb-4">
                  Sua assinatura esta aguardando a confirmacao do pagamento pelo administrador.
                </p>
                <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
                  <p className="text-sm text-amber-800">
                    Voce sera notificado assim que seu pagamento for confirmado e podera comecar a agendar seus cortes.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                    <p className="text-sm font-semibold text-green-700 mb-1">Status</p>
                    <p className="text-2xl font-bold text-green-800">Ativa</p>
                  </div>
                  <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-6 border border-amber-200">
                    <p className="text-sm font-semibold text-amber-700 mb-1">Validade</p>
                    <p className="text-2xl font-bold text-amber-800">{formatDate(subscription.end_date)}</p>
                  </div>
                </div>

                <div className="bg-zinc-50 rounded-xl p-6 border border-zinc-200">
                  <p className="text-zinc-600 mb-2">
                    <strong>Plano:</strong> {PLAN_CONFIG[subscription.plan]?.name || subscription.plan}
                  </p>
                  <p className="text-zinc-600 mb-2">
                    <strong>Agendamentos restantes:</strong> {subscription.remaining_appointments}
                  </p>
                  <p className="text-zinc-600">
                    <strong>Periodo:</strong> {formatDate(subscription.start_date)} ate {formatDate(subscription.end_date)}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
