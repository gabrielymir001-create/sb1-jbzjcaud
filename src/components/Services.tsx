import { useState } from 'react';
import { Scissors, X, Check, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const PLAN_CONFIG = {
  cabelo: {
    name: 'Plano Cabelo',
    price: 100,
    originalPrice: null,
    description: 'Corte à vontade',
    features: ['Cortes ilimitados'],
    badge: null
  },
  combo_basico: {
    name: 'Combo Básico',
    price: 150,
    originalPrice: 245,
    description: '4 cortes, combo depilação, hidratação, sobrancelha',
    features: ['4 cortes', 'Combo depilação', 'Hidratação', 'Sobrancelha'],
    badge: null
  },
  combo_extra: {
    name: 'Combo Extra',
    price: 150,
    originalPrice: 340,
    description: '4 cortes, limpeza de pele, selagem, sobrancelha',
    features: ['4 cortes', 'Limpeza de pele', 'Selagem', 'Sobrancelha'],
    badge: 'Mais Popular'
  },
  combo_premium: {
    name: 'Combo Premium',
    price: 250,
    originalPrice: 550,
    description: '4 cortes, 4 barbas, limpeza de pele, hidratação no cabelo, sobrancelha',
    features: ['4 cortes', '4 barbas', 'Limpeza de pele', 'Hidratação no cabelo', 'Sobrancelha'],
    badge: 'Mais Completo'
  },
};

export default function Services() {
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'cabelo' | 'combo_basico' | 'combo_extra' | 'combo_premium' | null>(null);
  const [clientName, setClientName] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleOpenModal = (plan: 'cabelo' | 'combo_basico' | 'combo_extra' | 'combo_premium') => {
    if (!user) {
      alert('Por favor, faça login para solicitar uma assinatura');
      return;
    }
    setSelectedPlan(plan);
    setClientName('');
    setSuccess(false);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan || !clientName.trim() || !user) return;

    setLoading(true);
    try {
      const config = PLAN_CONFIG[selectedPlan];
      const appointmentsTotal = selectedPlan === 'cabelo' ? 999 : 4;

      const { error } = await supabase.from('subscriptions').insert({
        user_id: user.id,
        plan: selectedPlan,
        status: 'pending',
        client_name: clientName.trim(),
        price_paid: config.price,
        appointments_remaining: 0,
        appointments_total: appointmentsTotal,
      });

      if (error) throw error;

      setSuccess(true);
    } catch (error) {
      console.error('Error creating subscription request:', error);
      alert('Erro ao solicitar assinatura. Por favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedPlan(null);
    setClientName('');
    setSuccess(false);
  };

  return (
    <section className="py-20 bg-zinc-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-amber-500 text-white rounded-full px-5 py-2 mb-4">
            <Scissors size={18} />
            <span className="font-semibold text-sm">Planos e Assinaturas</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-zinc-900 mb-4">Escolha Seu Plano</h2>
          <p className="text-zinc-600 text-lg max-w-2xl mx-auto">
            Selecione o plano ideal para você e aproveite nossos serviços com economia e comodidade
          </p>
        </div>

        <div className="max-w-4xl mx-auto mb-16">
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-zinc-200">
            <img
              src="https://i.postimg.cc/xdrCP6b4/barbearia-gif.gif"
              alt="Barbearia em ação"
              className="w-full h-auto"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {Object.entries(PLAN_CONFIG).map(([key, plan]) => (
            <div
              key={key}
              className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-zinc-200 hover:border-amber-400 flex flex-col relative"
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-amber-500 text-white text-xs font-bold px-4 py-1 rounded-full shadow-md">
                    {plan.badge}
                  </span>
                </div>
              )}

              <div className="text-center mb-6 pt-2">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-zinc-100 rounded-full mb-4">
                  <Scissors className="text-zinc-700" size={24} />
                </div>
                <h3 className="text-2xl font-bold text-zinc-900 mb-2">
                  {plan.name}
                </h3>
                <div className="space-y-1">
                  {plan.originalPrice && (
                    <p className="text-sm text-zinc-500 line-through">
                      De R$ {plan.originalPrice}
                    </p>
                  )}
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold text-zinc-900">
                      R$ {plan.price}
                    </span>
                    <span className="text-zinc-600 text-sm">/mês</span>
                  </div>
                </div>
              </div>

              <div className="flex-1 mb-6">
                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-zinc-700">
                      <Check size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => handleOpenModal(key as any)}
                className="w-full bg-zinc-900 hover:bg-amber-500 text-white font-semibold py-3 rounded-lg transition-all duration-300"
              >
                Assinar Agora
              </button>
            </div>
          ))}
        </div>
      </div>

      {showModal && selectedPlan && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
            {success ? (
              <div className="text-center py-12 px-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check className="text-green-600" size={40} />
                </div>
                <h3 className="text-2xl font-bold text-zinc-900 mb-3">Solicitação Enviada!</h3>
                <p className="text-zinc-600 mb-8 leading-relaxed">
                  Sua solicitação foi enviada com sucesso. O administrador irá confirmar o pagamento e você receberá uma notificação em breve.
                </p>
                <button
                  onClick={closeModal}
                  className="w-full bg-zinc-900 hover:bg-amber-500 text-white font-semibold py-3 rounded-lg transition-all"
                >
                  Fechar
                </button>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center p-6 border-b border-zinc-200">
                  <h3 className="text-xl font-bold text-zinc-900">Confirmar Assinatura</h3>
                  <button
                    onClick={closeModal}
                    className="text-zinc-400 hover:text-zinc-600 transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="p-6">
                  <div className="bg-zinc-50 rounded-xl p-5 mb-6 border border-zinc-200">
                    <div className="flex items-start gap-4">
                      <div className="bg-zinc-900 p-3 rounded-lg">
                        <Scissors className="text-white" size={24} />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-zinc-900 text-lg mb-2">{PLAN_CONFIG[selectedPlan].name}</p>
                        <ul className="space-y-2 mb-3">
                          {PLAN_CONFIG[selectedPlan].features.map((feature, idx) => (
                            <li key={idx} className="text-sm text-zinc-600 flex items-center gap-2">
                              <Check size={14} className="text-amber-500" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                        <div className="flex items-baseline gap-2 pt-2 border-t border-zinc-200">
                          {PLAN_CONFIG[selectedPlan].originalPrice && (
                            <span className="text-sm text-zinc-400 line-through">R$ {PLAN_CONFIG[selectedPlan].originalPrice}</span>
                          )}
                          <span className="font-bold text-zinc-900 text-2xl">R$ {PLAN_CONFIG[selectedPlan].price}</span>
                          <span className="text-sm text-zinc-600">/mês</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit}>
                    <div className="mb-6">
                      <label className="block text-sm font-semibold text-zinc-700 mb-2">
                        Nome Completo
                      </label>
                      <input
                        type="text"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="Digite seu nome completo"
                        className="w-full px-4 py-3 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                        required
                      />
                    </div>

                    <div className="bg-amber-50 rounded-lg p-4 mb-6 border border-amber-200">
                      <p className="text-sm text-amber-900 leading-relaxed">
                        Após o envio, aguarde a confirmação do pagamento pelo administrador. Você poderá começar a agendar assim que aprovado.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || !clientName.trim()}
                      className="w-full bg-zinc-900 hover:bg-amber-500 text-white font-semibold py-3.5 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="animate-spin" size={20} />
                          Enviando...
                        </>
                      ) : (
                        'Confirmar e Solicitar'
                      )}
                    </button>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
