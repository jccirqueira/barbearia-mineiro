/* eslint-disable react/prop-types */
import { useState, useEffect } from 'react';
import { X, Calendar, Clock, Scissors, User } from 'lucide-react';
import { fetchAPI } from '../lib/fetchAPI';

const EditAppointmentModal = ({ isOpen, onClose, onSave, appointment }) => {
  if (!isOpen || !appointment) return null;

  const [servicos, setServicos] = useState([]);
  const [barbeiros, setBarbeiros] = useState([]);
  const [form, setForm] = useState({ data: '', hora: '', servico_id: '', barbeiro_id: '' });

  useEffect(() => {
    if (isOpen && appointment) {
      const d = new Date(appointment.data_hora);
      setForm({
        data: d.toISOString().split('T')[0],
        hora: d.toTimeString().slice(0, 5),
        servico_id: appointment.servico?.id || appointment.servico_id || '',
        barbeiro_id: appointment.barbeiro?.id || appointment.barbeiro_id || '',
      });
      Promise.all([
        fetchAPI('servicos', 'select=*&order=nome'),
        fetchAPI('perfis_barbeiros', 'select=*&order=nome'),
      ]).then(([s, b]) => { setServicos(s || []); setBarbeiros(b || []); });
    }
  }, [isOpen, appointment]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      id: appointment.id,
      servico_id: form.servico_id,
      barbeiro_id: form.barbeiro_id,
      data_hora: new Date(`${form.data}T${form.hora}:00`).toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-barber-card border border-gray-800 rounded-xl w-full max-w-md shadow-2xl p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X size={24} /></button>
        <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2"><Calendar className="text-gold" /> Editar Agendamento</h2>
        <p className="text-gray-400 text-sm mb-6">Cliente: <span className="text-white font-bold">{appointment.cliente?.nome}</span></p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Data</label>
              <div className="relative"><Calendar size={18} className="absolute left-3 top-3 text-gray-400" />
                <input type="date" value={form.data} onChange={e => setForm({ ...form, data: e.target.value })} required
                  className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Hora</label>
              <div className="relative"><Clock size={18} className="absolute left-3 top-3 text-gray-400" />
                <input type="time" value={form.hora} onChange={e => setForm({ ...form, hora: e.target.value })} required
                  className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Serviço</label>
              <div className="relative"><Scissors size={18} className="absolute left-3 top-3 text-gray-500" />
                <select value={form.servico_id} onChange={e => setForm({ ...form, servico_id: e.target.value })} required
                  className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold appearance-none">
                  {servicos.map(s => <option key={s.id} value={s.id}>{s.nome}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Barbeiro</label>
              <div className="relative"><User size={18} className="absolute left-3 top-3 text-gray-500" />
                <select value={form.barbeiro_id} onChange={e => setForm({ ...form, barbeiro_id: e.target.value })} required
                  className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold appearance-none">
                  {barbeiros.map(b => <option key={b.id} value={b.id}>{b.nome}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white font-bold">Cancelar</button>
            <button type="submit" className="px-6 py-2 bg-gold text-black font-bold rounded-lg hover:brightness-110 shadow-lg shadow-gold/20">Salvar</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditAppointmentModal;
