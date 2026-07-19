/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Calendar, Clock, Lock, Tv, MessageSquare, Trash2, Pencil, Loader2 } from 'lucide-react';
import { useCompromissos } from '../lib/hooks/useCompromissos';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import NewPrivateAppointmentModal from '../components/NewPrivateAppointmentModal';

const formatDateTimeRange = (dataInicio, dataFim) => {
    if (!dataInicio) return { date: '-', timeRange: '--' };
    const d = new Date(dataInicio);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let date;
    if (d.toDateString() === today.toDateString()) date = 'Hoje';
    else if (d.toDateString() === tomorrow.toDateString()) date = 'Amanhã';
    else date = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

    const start = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const end = dataFim
        ? new Date(dataFim).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        : '--';
    return { date, timeRange: `${start} - ${end}` };
};

const Compromissos = () => {
    const { user } = useAuth();
    const { compromissos, loading, error, createCompromisso, updateCompromisso, deleteCompromisso } = useCompromissos();
    const toast = useToast();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAppt, setEditingAppt] = useState(null);

    const handleEdit = (item) => {
        setEditingAppt(item);
        setIsModalOpen(true);
    };

    const handleNew = () => {
        setEditingAppt(null);
        setIsModalOpen(true);
    };

    const handleSave = async (data) => {
        try {
            const payload = {
                barbeiro_id: user.id,
                titulo: data.titulo,
                tipo: data.tipo,
                data_inicio: `${data.data}T${data.horaInicio}:00`,
                data_fim: `${data.data}T${data.horaFim}:00`,
                notificar_tv: data.notificarTv || false,
                notificar_whatsapp: data.notificarWhatsapp || false,
            };

            let saved;
            if (editingAppt) {
                saved = await updateCompromisso(editingAppt.id, payload);
            } else {
                saved = await createCompromisso(payload);
            }

            if (data.notificarWhatsapp) {
                console.log(`[WHATSAPP] Enviando lembrete: ${data.titulo}`);
            }

            if (data.notificarTv) {
                const bc = new BroadcastChannel('barber_tv_channel');
                bc.postMessage({
                    type: 'PRIVATE_APPOINTMENT',
                    payload: { titulo: data.titulo, barbeiro: 'Fabiano', horaFim: data.horaFim }
                });
                bc.close();
            }

            toast.success('Compromisso salvo!');
            setIsModalOpen(false);
            setEditingAppt(null);
        } catch (err) {
            toast.error(err.message);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Tem certeza que deseja excluir este compromisso?")) {
            try {
                await deleteCompromisso(id);
                toast.success('Compromisso excluído.');
            } catch (err) {
                toast.error(err.message);
            }
        }
    };

    const getTypeColor = (tipo) => {
        switch (tipo) {
            case 'medico': return 'text-red-400 border-red-900 bg-red-900/20';
            case 'banco': return 'text-blue-400 border-blue-900 bg-blue-900/20';
            case 'pessoal': return 'text-green-400 border-green-900 bg-green-900/20';
            default: return 'text-gray-400 border-gray-800 bg-gray-800/50';
        }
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
                Erro ao carregar compromissos: {error}
            </div>
        )
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                    <Lock className="text-gold" /> Compromissos Particulares
                </h1>
                <button
                    onClick={handleNew}
                    className="bg-gold text-black font-bold px-4 py-2 rounded-lg hover:brightness-110 transition cursor-pointer shadow-lg shadow-gold/20 flex items-center gap-2"
                >
                    <Calendar size={18} />
                    Novo Compromisso
                </button>
            </div>

            <div className="grid gap-4">
                {compromissos.map((item) => {
                    const { date, timeRange } = formatDateTimeRange(item.data_inicio, item.data_fim);
                    return (
                        <div key={item.id} className="bg-barber-card p-4 rounded-xl border border-gray-800 hover:border-gold/50 transition-colors flex items-center justify-between group">
                            <div className="flex items-center gap-6">
                                <div className="flex flex-col items-center justify-center bg-[#252525] p-3 rounded-lg min-w-[100px] border border-gray-800 group-hover:border-gold/30">
                                    <span className="text-gray-400 text-xs uppercase font-bold">{date}</span>
                                    <div className="text-gold font-bold flex items-center gap-1">
                                        <Clock size={14} />
                                        <span>{timeRange}</span>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                        {item.titulo}
                                        <span className={`text-xs px-2 py-0.5 rounded border ${getTypeColor(item.tipo)} uppercase`}>
                                            {item.tipo}
                                        </span>
                                    </h3>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                {item.notificar_tv && <Tv size={18} className="text-gold" title="Notificação na TV ativa" />}
                                {item.notificar_whatsapp && <MessageSquare size={18} className="text-green-500" title="Lembrete WhatsApp ativo" />}

                                <button
                                    onClick={() => handleEdit(item)}
                                    className="text-gray-500 hover:text-white transition-colors p-2"
                                    title="Editar"
                                >
                                    <Pencil size={18} />
                                </button>
                                <button
                                    onClick={() => handleDelete(item.id)}
                                    className="text-gray-500 hover:text-red-500 transition-colors p-2"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    )
                })}

                {compromissos.length === 0 && (
                    <div className="text-center py-10 text-gray-500">
                        Nenhum compromisso marcado.
                    </div>
                )}
            </div>

            <NewPrivateAppointmentModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingAppt(null) }}
                onSave={handleSave}
                initialData={editingAppt}
            />
        </div>
    );
};

export default Compromissos;
