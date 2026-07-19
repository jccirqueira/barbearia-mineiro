/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Calendar, User, Scissors, CheckCircle, XCircle, AlertCircle, Loader2, Pencil } from 'lucide-react';
import { useAgendamentos } from '../lib/hooks/useAgendamentos';
import { useToast } from '../contexts/ToastContext';
import EditAppointmentModal from '../components/EditAppointmentModal';

const formatDateTime = (iso) => {
    if (!iso) return { date: '-', time: '--' };
    const d = new Date(iso);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let date;
    if (d.toDateString() === today.toDateString()) date = 'Hoje';
    else if (d.toDateString() === tomorrow.toDateString()) date = 'Amanhã';
    else date = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

    const time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return { date, time };
};

const Agendamentos = () => {
    const [filter, setFilter] = useState('todos');
    const { agendamentos, loading, error, updateAgendamento, deleteAgendamento } = useAgendamentos(filter);
    const toast = useToast();
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editingAppt, setEditingAppt] = useState(null);

    const filtered = agendamentos;

    const getStatusColor = (status) => {
        switch (status) {
            case 'confirmado': return 'bg-green-900 text-green-300 border-green-700';
            case 'pendente': return 'bg-yellow-900 text-yellow-300 border-yellow-700';
            case 'concluido': return 'bg-blue-900 text-blue-300 border-blue-700';
            case 'cancelado': return 'bg-red-900 text-red-300 border-red-700';
            default: return 'bg-gray-700 text-gray-300';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'confirmado': return <CheckCircle size={16} />;
            case 'pendente': return <AlertCircle size={16} />;
            case 'concluido': return <CheckCircle size={16} />;
            case 'cancelado': return <XCircle size={16} />;
            default: return null;
        }
    };

    const changeStatus = async (id, newStatus, label) => {
        try {
            await updateAgendamento(id, { status: newStatus });
            toast.success(`Agendamento ${label}!`);
        } catch (err) {
            toast.error(err.message);
        }
    };

    const handleEditSave = async (data) => {
        try {
            await updateAgendamento(data.id, { servico_id: data.servico_id, barbeiro_id: data.barbeiro_id, data_hora: data.data_hora });
            toast.success('Agendamento atualizado!');
            setEditModalOpen(false);
            setEditingAppt(null);
        } catch (err) {
            toast.error(err.message);
        }
    };

    const handleCallClient = (item) => {
        const bc = new BroadcastChannel('barber_tv_channel');
        bc.postMessage({
            type: 'CALL_CLIENT',
            payload: {
                id: item.id,
                cliente: item.cliente?.nome || 'Cliente',
                servico: item.servico?.nome || 'Serviço',
                horario: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                status: 'CHAMANDO'
            }
        });
        bc.close();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 size={32} className="animate-spin text-gold" />
            </div>
        )
    }

    if (error) {
        return (
            <div className="p-4 bg-red-900/40 border border-red-800 rounded-lg text-red-300">
                Erro ao carregar agendamentos: {error}
            </div>
        )
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                    <Calendar className="text-gold" /> Agendamentos
                </h1>
                <div className="flex bg-barber-card rounded-lg p-1 border border-gray-800">
                    {['todos', 'pendente', 'confirmado', 'concluido'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1 rounded-md text-sm font-medium transition-all ${filter === f ? 'bg-gold text-black shadow-lg' : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {filtered.length === 0 && (
                <div className="text-center text-gray-500 py-12">
                    Nenhum agendamento encontrado.
                </div>
            )}

            <div className="grid gap-4">
                {filtered.map((item) => {
                    const { date, time } = formatDateTime(item.data_hora);
                    return (
                        <div key={item.id} className="bg-barber-card p-4 rounded-xl border border-gray-800 hover:border-gold/50 transition-colors flex items-center justify-between group">
                            <div className="flex items-center gap-6">
                                <div className="flex flex-col items-center justify-center bg-[#252525] p-3 rounded-lg min-w-[80px] border border-gray-800 group-hover:border-gold/30">
                                    <span className="text-gray-400 text-xs uppercase font-bold">{date}</span>
                                    <span className="text-gold text-2xl font-bold">{time}</span>
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                        {item.cliente?.nome || 'Cliente'}
                                    </h3>
                                    <div className="flex items-center gap-4 text-gray-400 text-sm mt-1">
                                        <span className="flex items-center gap-1"><Scissors size={14} /> {item.servico?.nome || 'Serviço'}</span>
                                        <span className="flex items-center gap-1"><User size={14} /> {item.barbeiro?.nome || 'Barbeiro'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <button onClick={() => handleCallClient(item)}
                                    className="bg-gold text-black font-bold text-xs px-3 py-1.5 rounded hover:brightness-110 shadow-lg shadow-gold/20">CHAMAR</button>
                                {(item.status === 'pendente' || item.status === 'confirmado') && (
                                    <button onClick={() => { setEditingAppt(item); setEditModalOpen(true) }}
                                        className="text-gray-500 hover:text-white transition-colors p-1.5" title="Editar">
                                        <Pencil size={16} />
                                    </button>
                                )}
                                {item.status === 'pendente' && (
                                    <button onClick={() => changeStatus(item.id, 'confirmado', 'confirmado')}
                                        className="bg-green-900/50 hover:bg-green-900 text-green-300 text-xs px-3 py-1.5 rounded border border-green-700 font-bold transition-colors">Confirmar</button>
                                )}
                                {item.status === 'confirmado' && (
                                    <button onClick={() => changeStatus(item.id, 'concluido', 'concluído')}
                                        className="bg-blue-900/50 hover:bg-blue-900 text-blue-300 text-xs px-3 py-1.5 rounded border border-blue-700 font-bold transition-colors">Concluir</button>
                                )}
                                {(item.status === 'pendente' || item.status === 'confirmado') && (
                                    <button onClick={() => changeStatus(item.id, 'cancelado', 'cancelado')}
                                        className="bg-red-900/30 hover:bg-red-900/50 text-red-300 text-xs px-2 py-1.5 rounded border border-red-800/50 font-bold transition-colors" title="Cancelar">
                                        <XCircle size={16} />
                                    </button>
                                )}
                                <div className={`px-3 py-1.5 rounded-full border flex items-center gap-2 text-xs font-bold uppercase ${getStatusColor(item.status)}`}>
                                    {getStatusIcon(item.status)}
                                    {item.status === 'pendente' ? 'Pend.' : item.status}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            <EditAppointmentModal isOpen={editModalOpen} onClose={() => { setEditModalOpen(false); setEditingAppt(null) }}
                onSave={handleEditSave} appointment={editingAppt} />
        </div>
    );
};

export default Agendamentos;
