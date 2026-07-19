/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Clock, Plus, Trash2, Loader2, RefreshCw, X } from 'lucide-react';
import { useIndisponibilidade } from '../lib/hooks/useIndisponibilidade';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

const formatPeriodo = (inicio, fim) => {
  const d = (iso) => new Date(iso)
  const mesmaData = d(inicio).toDateString() === d(fim).toDateString()
  const data = d(inicio).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })
  const hInicio = d(inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  const hFim = d(fim).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return mesmaData ? `${data} • ${hInicio} às ${hFim}` : `${data} ${hInicio} — ${d(fim).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} ${hFim}`
}

const Indisponibilidade = () => {
  const { user } = useAuth()
  const { periodos, loading, error, createPeriodo, deletePeriodo } = useIndisponibilidade()
  const toast = useToast()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ data: '', inicio: '', fim: '', motivo: '' })

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      const dataInicio = new Date(`${form.data}T${form.inicio}:00`).toISOString()
      const dataFim = new Date(`${form.data}T${form.fim}:00`).toISOString()

      if (new Date(dataFim) <= new Date(dataInicio)) {
        toast.warning('O horário de fim deve ser após o início.')
        return
      }

      await createPeriodo({
        barbeiro_id: user.id,
        data_inicio: dataInicio,
        data_fim: dataFim,
        motivo: form.motivo || '',
      })
      toast.success('Período de indisponibilidade registrado!')
      setForm({ data: '', inicio: '', fim: '', motivo: '' })
      setShowForm(false)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const hoje = new Date().toISOString().split('T')[0]

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-gold" /></div>
  }

  if (error) {
    return (
      <div className="bg-barber-card p-6 rounded-xl border border-red-800/50 text-center max-w-lg mx-auto mt-12">
        <p className="text-red-400 font-bold mb-2">Erro ao carregar</p>
        <p className="text-gray-400 text-sm mb-4">{error}</p>
        <button onClick={() => window.location.reload()} className="bg-gold text-black font-bold px-4 py-2 rounded-lg inline-flex items-center gap-2">
          <RefreshCw size={16} /> Tentar novamente
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white flex items-center gap-2">
          <Clock className="text-gold" /> Indisponibilidade
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-gold text-black font-bold px-4 py-2 rounded-lg hover:brightness-110 transition inline-flex items-center gap-2 shadow-lg shadow-gold/20"
        >
          {showForm ? <X size={20} /> : <Plus size={20} />}
          {showForm ? 'Cancelar' : 'Novo Período'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-barber-card p-6 rounded-xl border border-gray-800 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Data</label>
              <input type="date" value={form.data} min={hoje} required
                onChange={e => setForm({ ...form, data: e.target.value })}
                className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 px-4 text-white focus:border-gold focus:outline-none" />
            </div>
            <div>
              <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Início</label>
              <input type="time" value={form.inicio} required
                onChange={e => setForm({ ...form, inicio: e.target.value })}
                className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 px-4 text-white focus:border-gold focus:outline-none" />
            </div>
            <div>
              <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Fim</label>
              <input type="time" value={form.fim} required
                onChange={e => setForm({ ...form, fim: e.target.value })}
                className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 px-4 text-white focus:border-gold focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Motivo (opcional)</label>
            <input type="text" value={form.motivo} placeholder="Ex: Almoço, Folga, Médico..."
              onChange={e => setForm({ ...form, motivo: e.target.value })}
              className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 px-4 text-white focus:border-gold focus:outline-none" />
          </div>
          <div className="flex justify-end">
            <button type="submit" className="bg-gold text-black font-bold px-6 py-2 rounded-lg hover:brightness-110 transition shadow-lg shadow-gold/20">
              Salvar
            </button>
          </div>
        </form>
      )}

      {periodos.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          Nenhum período de indisponibilidade cadastrado.
        </div>
      )}

      <div className="space-y-3">
        {periodos.map((p) => (
          <div key={p.id} className="bg-barber-card p-4 rounded-xl border border-gray-800 hover:border-red-800/50 transition-colors flex items-center justify-between group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-red-900/30 rounded-lg flex items-center justify-center text-red-400 shrink-0">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-white font-bold">{formatPeriodo(p.data_inicio, p.data_fim)}</p>
                {p.motivo && <p className="text-gray-400 text-sm">{p.motivo}</p>}
              </div>
            </div>
            <button
              onClick={async () => {
                if (window.confirm('Remover este período?')) {
                  try {
                    await deletePeriodo(p.id)
                    toast.success('Período removido.')
                  } catch (err) {
                    toast.error(err.message)
                  }
                }
              }}
              className="text-gray-500 hover:text-red-500 transition-colors p-2"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Indisponibilidade
