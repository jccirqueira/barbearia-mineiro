/* eslint-disable react/prop-types */
import { useState, useEffect } from 'react';
import { Users, Phone, Star, Calendar, Search, Plus, Loader2, RefreshCw, ChevronDown, ChevronUp, Clock, Scissors } from 'lucide-react';
import { fetchAPI, insertAPI } from '../lib/fetchAPI';
import { useToast } from '../contexts/ToastContext';
import NewClientModal from '../components/NewClientModal';

const Clientes = () => {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [historico, setHistorico] = useState({});
  const [loadingHistorico, setLoadingHistorico] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const toast = useToast();

  const fetchClientes = async () => {
    setLoading(true);
    setErro(null);
    try {
      const data = await fetchAPI('clientes', 'select=*&order=nome');
      setClientes(data || []);
    } catch (e) {
      setErro(e.message);
    }
    setLoading(false);
  };

  useEffect(() => { fetchClientes() }, []);

  const loadHistorico = async (clienteId) => {
    if (historico[clienteId]) return;
    setLoadingHistorico(prev => ({ ...prev, [clienteId]: true }));
    try {
      const data = await fetchAPI('agendamentos',
        `select=*,servico:servicos!servico_id(nome,preco),barbeiro:perfis_barbeiros!barbeiro_id(nome)&cliente_id=eq.${clienteId}&order=data_hora.desc&limit=10`);
      setHistorico(prev => ({ ...prev, [clienteId]: data || [] }));
    } catch { }
    setLoadingHistorico(prev => ({ ...prev, [clienteId]: false }));
  };

  const toggleExpand = (id) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
      loadHistorico(id);
    }
  };

  const handleSaveClient = async (data) => {
    try {
      const payload = { nome: data.nome, telefone_whatsapp: data.telefone_whatsapp };
      const result = await fetchAPI('clientes', `telefone_whatsapp=eq.${encodeURIComponent(data.telefone_whatsapp)}&limit=1`);
      if ((result || []).length > 0) {
        toast.warning('Já existe um cliente com este telefone.');
        return;
      }
      await insertAPI('clientes', payload);
      toast.success('Cliente cadastrado!');
      setIsModalOpen(false);
      fetchClientes();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const filtered = clientes.filter(c =>
    !search || c.nome?.toLowerCase().includes(search.toLowerCase()) ||
    c.telefone_whatsapp?.includes(search)
  );

  const formatPhone = (phone) => {
    if (!phone) return '-';
    const d = phone.replace(/\D/g, '');
    if (d.length === 11) return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`;
    return phone;
  };

  const formatDate = (iso) => {
    if (!iso) return 'Nunca';
    return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-gold" /></div>;
  }

  if (erro) {
    return (
      <div className="bg-barber-card p-6 rounded-xl border border-red-800/50 text-center max-w-lg mx-auto mt-12">
        <p className="text-red-400 font-bold mb-2">Erro ao carregar clientes</p>
        <p className="text-gray-400 text-sm mb-4">{erro}</p>
        <button onClick={fetchClientes} className="bg-gold text-black font-bold px-4 py-2 rounded-lg hover:brightness-110 transition inline-flex items-center gap-2">
          <RefreshCw size={16} /> Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h1 className="text-3xl font-bold text-white flex items-center gap-2">
          <Users className="text-gold" /> Clientes
        </h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-gold text-black font-bold px-4 py-2 rounded-lg hover:brightness-110 transition inline-flex items-center gap-2 shadow-lg shadow-gold/20"
        >
          <Plus size={20} /> Novo Cliente
        </button>
      </div>

      <div className="relative max-w-md">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar por nome ou telefone..."
          className="w-full pl-10 pr-4 py-2.5 bg-barber-card border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
        />
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          {search ? 'Nenhum cliente encontrado para esta busca.' : 'Nenhum cliente cadastrado.'}
        </div>
      )}

      <div className="space-y-3">
        {filtered.map(cliente => (
          <div key={cliente.id} className="bg-barber-card rounded-xl border border-gray-800 overflow-hidden">
            <div
              className="p-4 flex items-center justify-between cursor-pointer hover:bg-[#252525] transition-colors"
              onClick={() => toggleExpand(cliente.id)}
            >
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className="w-12 h-12 bg-[#252525] rounded-full flex items-center justify-center text-gold font-bold text-lg shrink-0">
                  {cliente.nome?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="min-w-0">
                  <h3 className="text-white font-bold truncate">{cliente.nome}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-400 mt-1">
                    <span className="flex items-center gap-1"><Phone size={14} /> {formatPhone(cliente.telefone_whatsapp)}</span>
                    <span className="flex items-center gap-1"><Star size={14} className="text-gold" /> {cliente.pontos_fidelidade || 0} pts</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="text-gray-500 text-sm hidden md:block">Última visita: {formatDate(cliente.ultima_visita)}</span>
                {expandedId === cliente.id ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
              </div>
            </div>

            {expandedId === cliente.id && (
              <div className="border-t border-gray-800 p-4 bg-[#191919]">
                <h4 className="text-sm font-bold text-gray-300 mb-3 flex items-center gap-2">
                  <Calendar size={16} /> Histórico de Agendamentos
                </h4>
                {loadingHistorico[cliente.id] ? (
                  <div className="flex items-center gap-2 text-gray-500 text-sm"><Loader2 size={14} className="animate-spin" /> Carregando...</div>
                ) : !historico[cliente.id] || historico[cliente.id].length === 0 ? (
                  <p className="text-gray-500 text-sm">Nenhum agendamento encontrado.</p>
                ) : (
                  <div className="space-y-2">
                    {historico[cliente.id].map(ag => (
                      <div key={ag.id} className="flex items-center justify-between bg-[#252525] p-3 rounded-lg text-sm">
                        <div className="flex items-center gap-3">
                          <span className="text-gold font-bold">{new Date(ag.data_hora).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</span>
                          <span className="flex items-center gap-1 text-gray-300"><Clock size={14} /> {new Date(ag.data_hora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                          <span className="flex items-center gap-1 text-gray-400"><Scissors size={14} /> {ag.servico?.nome || 'Serviço'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400">R$ {Number(ag.servico?.preco || 0).toFixed(2).replace('.', ',')}</span>
                          <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                            ag.status === 'concluido' ? 'bg-green-900 text-green-300' :
                            ag.status === 'cancelado' ? 'bg-red-900 text-red-300' :
                            ag.status === 'confirmado' ? 'bg-blue-900 text-blue-300' :
                            'bg-yellow-900 text-yellow-300'
                          }`}>{ag.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <NewClientModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveClient} />
    </div>
  );
};

export default Clientes;
