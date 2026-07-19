/* eslint-disable react/prop-types */
import { useState, useEffect } from 'react';
import { X, Scissors, Clock, DollarSign, Tag } from 'lucide-react';

const NewServiceModal = ({ isOpen, onClose, onSave, initialData = null }) => {
    if (!isOpen) return null;

    const [formData, setFormData] = useState({
        nome: '',
        preco: '',
        duracao_minutos: 30,
        categoria: 'Cabelo',
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                nome: initialData.nome || '',
                preco: initialData.preco || '',
                duracao_minutos: initialData.duracao_minutos || 30,
                categoria: initialData.categoria || 'Cabelo',
            });
        } else {
            setFormData({
                nome: '',
                preco: '',
                duracao_minutos: 30,
                categoria: 'Cabelo',
            });
        }
    }, [initialData, isOpen]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            nome: formData.nome,
            preco: parseFloat(formData.preco) || 0,
            duracao_minutos: parseInt(formData.duracao_minutos) || 0,
            categoria: formData.categoria,
        });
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
                    <Scissors className="text-gold" />
                    {initialData ? 'Editar Serviço' : 'Novo Serviço'}
                </h2>
                <p className="text-gray-400 text-sm mb-6">
                    {initialData ? 'Atualizar informações do serviço.' : 'Adicionar novo serviço ao catálogo.'}
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Nome do Serviço</label>
                        <input
                            type="text"
                            name="nome"
                            value={formData.nome || ''}
                            onChange={handleChange}
                            placeholder="Ex: Corte Degrade"
                            className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 px-4 text-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Preço (R$)</label>
                            <div className="relative">
                                <DollarSign size={18} className="absolute left-3 top-3 text-gray-500" />
                                <input
                                    type="number"
                                    name="preco"
                                    value={formData.preco || ''}
                                    onChange={handleChange}
                                    placeholder="0.00"
                                    step="0.01"
                                    className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Duração (min)</label>
                            <div className="relative">
                                <Clock size={18} className="absolute left-3 top-3 text-gray-500" />
                                <input
                                    type="number"
                                    name="duracao_minutos"
                                    value={formData.duracao_minutos || ''}
                                    onChange={handleChange}
                                    className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Categoria</label>
                        <div className="relative">
                            <Tag size={18} className="absolute left-3 top-3 text-gray-500" />
                            <select
                                name="categoria"
                                value={formData.categoria || 'Cabelo'}
                                onChange={handleChange}
                                className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none appearance-none"
                            >
                                <option>Cabelo</option>
                                <option>Barba</option>
                                <option>Combo</option>
                                <option>Face</option>
                                <option>Outros</option>
                            </select>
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
                            {initialData ? 'Atualizar Serviço' : 'Salvar Serviço'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NewServiceModal;
