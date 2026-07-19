/* eslint-disable react/prop-types */
import React, { useState } from 'react';
import { X, Calendar, Clock, Lock, MessageSquare } from 'lucide-react';

const NewPrivateAppointmentModal = ({ isOpen, onClose, onSave, initialData }) => {
    if (!isOpen) return null;

    const [formData, setFormData] = useState({
        titulo: '',
        tipo: 'pessoal',
        data: '',
        horaInicio: '',
        horaFim: '',
        notificarTv: false,
        notificarWhatsapp: false
    });

    React.useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData({
                titulo: '',
                tipo: 'pessoal',
                data: '',
                horaInicio: '',
                horaFim: '',
                notificarTv: false,
                notificarWhatsapp: false
            });
        }
    }, [initialData, isOpen]);

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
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
                    <Lock className="text-gold" />
                    Compromisso Particular
                </h2>
                <p className="text-gray-400 text-sm mb-6">Agende seus compromissos pessoais.</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Título</label>
                        <input
                            type="text"
                            name="titulo"
                            value={formData.titulo}
                            onChange={handleChange}
                            placeholder="Ex: Consulta Dentista"
                            className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 px-4 text-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Tipo</label>
                        <select
                            name="tipo"
                            value={formData.tipo}
                            onChange={handleChange}
                            className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 px-4 text-white focus:border-gold focus:outline-none"
                        >
                            <option value="pessoal">Pessoal</option>
                            <option value="medico">Médico</option>
                            <option value="banco">Banco</option>
                            <option value="outros">Outros</option>
                        </select>
                    </div>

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
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Início</label>
                            <div className="relative">
                                <Clock size={18} className="absolute left-3 top-3 text-gray-400" />
                                <input
                                    type="time"
                                    name="horaInicio"
                                    value={formData.horaInicio}
                                    onChange={handleChange}
                                    className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Fim</label>
                            <div className="relative">
                                <Clock size={18} className="absolute left-3 top-3 text-gray-400" />
                                <input
                                    type="time"
                                    name="horaFim"
                                    value={formData.horaFim}
                                    onChange={handleChange}
                                    className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-gray-800 pt-4 mt-2 space-y-3">
                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="notificarTv"
                                name="notificarTv"
                                checked={formData.notificarTv}
                                onChange={handleChange}
                                className="w-5 h-5 accent-gold bg-[#121212] border-gray-700 rounded focus:ring-gold"
                            />
                            <label htmlFor="notificarTv" className="text-gray-300 text-sm flex items-center gap-2 cursor-pointer">
                                <TvIcon /> Mostrar aviso na TV
                            </label>
                        </div>
                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="notificarWhatsapp"
                                name="notificarWhatsapp"
                                checked={formData.notificarWhatsapp}
                                onChange={handleChange}
                                className="w-5 h-5 accent-gold bg-[#121212] border-gray-700 rounded focus:ring-gold"
                            />
                            <label htmlFor="notificarWhatsapp" className="text-gray-300 text-sm flex items-center gap-2 cursor-pointer">
                                <MessageSquare size={16} /> Receber lembrete no WhatsApp
                            </label>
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
                            Salvar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// Simple TvIcon component to avoid another import or misuse
const TvIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="15" rx="2" ry="2"></rect>
        <polyline points="17 2 12 7 7 2"></polyline>
    </svg>
);

export default NewPrivateAppointmentModal;
