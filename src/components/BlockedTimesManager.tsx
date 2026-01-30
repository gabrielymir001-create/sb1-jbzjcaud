import { useState, useEffect } from 'react';
import { Clock, Ban, Trash2, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { BlockedTimeSlot } from '../types';

export default function BlockedTimesManager() {
  const [blockedTimes, setBlockedTimes] = useState<BlockedTimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    blocked_date: '',
    start_time: '',
    end_time: '',
    reason: '',
  });

  useEffect(() => {
    loadBlockedTimes();
  }, []);

  const loadBlockedTimes = async () => {
    try {
      const { data, error } = await supabase
        .from('blocked_time_slots')
        .select('*')
        .order('blocked_date', { ascending: true })
        .order('start_time', { ascending: true });

      if (error) throw error;
      setBlockedTimes(data || []);
    } catch (error) {
      console.error('Error loading blocked times:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.blocked_date || !formData.start_time || !formData.end_time) {
      alert('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    if (formData.start_time >= formData.end_time) {
      alert('O horário de início deve ser anterior ao horário de fim');
      return;
    }

    try {
      const { error } = await supabase.from('blocked_time_slots').insert([
        {
          blocked_date: formData.blocked_date,
          start_time: formData.start_time,
          end_time: formData.end_time,
          reason: formData.reason || '',
        },
      ]);

      if (error) throw error;

      setFormData({
        blocked_date: '',
        start_time: '',
        end_time: '',
        reason: '',
      });
      setShowForm(false);
      loadBlockedTimes();
      alert('Horários bloqueados com sucesso!');
    } catch (error) {
      console.error('Error blocking times:', error);
      alert('Erro ao bloquear horários');
    }
  };

  const deleteBlockedTime = async (id: string) => {
    if (!confirm('Deseja desbloquear este período?')) return;

    try {
      const { error } = await supabase
        .from('blocked_time_slots')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadBlockedTimes();
      alert('Horários desbloqueados com sucesso!');
    } catch (error) {
      console.error('Error deleting blocked time:', error);
      alert('Erro ao desbloquear horários');
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-6 border border-zinc-200">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-t-amber-600 border-r-amber-600 border-b-transparent border-l-transparent mx-auto mb-3"></div>
          <p className="text-zinc-600 text-sm">Carregando horários bloqueados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 border border-zinc-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-zinc-200">
        <div className="flex items-center gap-3">
          <div className="bg-red-100 p-2 rounded-lg">
            <Ban className="text-red-600" size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-zinc-900">Horários Bloqueados</h3>
            <p className="text-sm text-zinc-600">Gerencie períodos indisponíveis</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg transition-all flex items-center gap-2 font-semibold text-sm"
        >
          <Plus size={16} />
          Bloquear
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-zinc-50 rounded-xl border border-zinc-200">
          <h4 className="text-sm font-bold text-zinc-900 mb-4 flex items-center gap-2">
            <Clock className="text-zinc-600" size={16} />
            Novo Bloqueio
          </h4>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Data
              </label>
              <input
                type="date"
                value={formData.blocked_date}
                onChange={(e) => setFormData({ ...formData, blocked_date: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300 focus:border-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-600 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Motivo (opcional)
              </label>
              <input
                type="text"
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Ex: Almoço"
                className="w-full px-3 py-2 rounded-lg border border-zinc-300 focus:border-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-600 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Início
              </label>
              <input
                type="time"
                value={formData.start_time}
                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300 focus:border-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-600 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Fim
              </label>
              <input
                type="time"
                value={formData.end_time}
                onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300 focus:border-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-600 text-sm"
                required
              />
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-all font-semibold text-sm"
            >
              Bloquear
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setFormData({ blocked_date: '', start_time: '', end_time: '', reason: '' });
              }}
              className="px-4 py-2 rounded-lg border border-zinc-300 text-zinc-700 font-semibold hover:bg-zinc-50 transition-colors text-sm"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {blockedTimes.length === 0 ? (
          <div className="text-center py-8 bg-zinc-50 rounded-xl border border-zinc-200">
            <Ban className="text-zinc-400 mx-auto mb-2" size={32} />
            <p className="text-zinc-600 text-sm font-medium">Nenhum horário bloqueado</p>
          </div>
        ) : (
          blockedTimes.map((blocked) => (
            <div
              key={blocked.id}
              className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200"
            >
              <div className="flex items-center gap-3 flex-1">
                <div className="bg-red-100 p-2 rounded">
                  <Ban className="text-red-600" size={16} />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <div>
                      <p className="text-xs text-red-600 font-semibold">Data</p>
                      <p className="text-sm text-zinc-900 font-semibold">
                        {new Date(blocked.blocked_date + 'T00:00:00').toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-red-600 font-semibold">Período</p>
                      <p className="text-sm text-zinc-900 font-semibold">
                        {blocked.start_time} - {blocked.end_time}
                      </p>
                    </div>
                    {blocked.reason && (
                      <div>
                        <p className="text-xs text-red-600 font-semibold">Motivo</p>
                        <p className="text-sm text-zinc-900 font-semibold">{blocked.reason}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => deleteBlockedTime(blocked.id)}
                className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-all"
                title="Desbloquear horário"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
