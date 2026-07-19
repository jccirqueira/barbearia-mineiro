/* eslint-disable react/prop-types */
import { useState, useEffect } from 'react';
import { X, Calendar, Clock, Scissors, Loader2 } from 'lucide-react';
import { fetchAPI } from '../lib/fetchAPI';
import ClientAutocomplete from './ClientAutocomplete';

const NewAppointmentModal = ({ isOpen, onClose, onSave }) => {
    if (!isOpen) return null;

    const [servicos, setServicos] = useState([]);
    const [barbeiros, setBarbeiros] = useState([]);
    const [loadingData, setLoadingData] = useState(true);
    const [selectedClient, setSelectedClient] = useState(null);
    const [formData, setFormData] = useState({
        nomeCliente: '',
        whatsapp: '',
        servico_id: '',
        barbeiro_id: '',
        data: '',
        hora: ''
    });

    useEffect(() => {
        if (isOpen) {
            setSelectedClient(null);
            setLoadingData(true);
            setFormData({
                nomeCliente: '',
                whatsapp: '',
                servico_id: '',
                barbeiro_id: '',
                data: '',
                hora: ''
            });
            Promise.all([
                fetchAPI('servicos', 'select=*&order=nome'),
                fetchAPI('perfis_barbeiros', 'select=*&order=nome'),
            ]).then(([s, b]) => {
                const servicosData = s || [];
                const barbeirosData = b || [];
                setServicos(servicosData);
                setBarbeiros(barbeirosData);
                if (servicosData.length) {
                    setFormData(prev => ({ ...prev, servico_id: servicosData[0].id }));
                }
                if (barbeirosData.length) {
                    setFormData(prev => ({ ...prev, barbeiro_id: barbeirosData[0].id }));
                }
                setLoadingData(false);
            });
        }
    }, [isOpen]);

    const handleClientSelect = (client) => {
        setSelectedClient(client);
        if (client) {
            setFormData(prev => ({
                ...prev,
                nomeCliente: client.nome,
                whatsapp: client.telefone_whatsapp
            }));
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...formData, cliente_id: selectedClient?.id || null });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-barber-card border border-gray-800 rounded-xl w-full max-w-md shadow-2xl p-6 relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                >
                    <X size={24} />
                </button>

                <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
                    <Calendar className="text-gold" />
                    Novo Agendamento
                </h2>
                <p className="text-gray-400 text-sm mb-6">Preencha os dados para marcar um horário.</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Cliente</label>
                        <ClientAutocomplete onSelect={handleClientSelect} />
                    </div>

                    <div>
                        <label className="block text-gray-400 text-xs font-bold uppercase mb-1">WhatsApp</label>
                        <input
                            type="tel"
                            name="whatsapp"
                            value={formData.whatsapp}
                            onChange={handleChange}
                            placeholder={selectedClient ? '' : "(31) 99999-9999"}
                            className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 px-4 text-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold disabled:opacity-60 disabled:cursor-not-allowed"
                            readOnly={!!selectedClient}
                            required
                        />
                    </div>

                    {loadingData ? (
                        <div className="flex items-center justify-center py-4">
                            <Loader2 size={20} className="animate-spin text-gold" />
                        </div>
                    ) : (
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Serviço</label>
                            <div className="relative">
                                <Scissors size={18} className="absolute left-3 top-3 text-gray-500" />
                                <select
                                    name="servico_id"
                                    value={formData.servico_id}
                                    onChange={handleChange}
                                    className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none appearance-none"
                                    required
                                >
                                    <option value="" disabled>Selecione...</option>
                                    {servicos.map(s => (
                                        <option key={s.id} value={s.id}>{s.nome}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Barbeiro</label>
                            <select
                                name="barbeiro_id"
                                value={formData.barbeiro_id}
                                onChange={handleChange}
                                className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 px-4 text-white focus:border-gold focus:outline-none"
                                required
                            >
                                <option value="" disabled>Selecione...</option>
                                {barbeiros.map(b => (
                                    <option key={b.id} value={b.id}>{b.nome}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Data</label>
                            <div className="relative">
                                <Calendar size={18} className="absolute left-3 top-3 text-gray-400" />
                                <input
                                    type="date"
                                    name="data"
                                    value={formData.data}
                                    onChange={handleChange}
                                    className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Hora</label>
                            <div className="relative">
                                <Clock size={18} className="absolute left-3 top-3 text-gray-400" />
                                <input
                                    type="time"
                                    name="hora"
                                    value={formData.hora}
                                    onChange={handleChange}
                                    className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-gray-400 hover:text-white font-bold transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 bg-gold text-black font-bold rounded-lg hover:brightness-110 shadow-lg shadow-gold/20 transition-all"
                        >
                            Confirmar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NewAppointmentModal;
