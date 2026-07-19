/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react';
import { X, DollarSign, Tag, FileText, Calendar } from 'lucide-react';

const NewTransactionModal = ({ isOpen, onClose, onSave, initialType = 'saida', initialData = null }) => {
    if (!isOpen) return null;

    const [formData, setFormData] = useState({
        descricao: '',
        valor: '',
        tipo: initialType,
        categoria: '',
        data: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setFormData({
                    descricao: initialData.descricao || '',
                    valor: initialData.valor || '',
                    tipo: initialData.tipo || initialType,
                    categoria: initialData.categoria || '',
                    data: initialData.data_lancamento
                        ? new Date(initialData.data_lancamento).toISOString().split('T')[0]
                        : new Date().toISOString().split('T')[0],
                });
            } else {
                setFormData({
                    descricao: '',
                    valor: '',
                    tipo: initialType,
                    categoria: '',
                    data: new Date().toISOString().split('T')[0],
                });
            }
        }
    }, [isOpen, initialType, initialData]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            ...formData,
            valor: parseFloat(formData.valor) || 0
        });
    };

    const categorias = formData.tipo === 'entrada'
        ? [
            { value: 'servico', label: 'Serviço' },
            { value: 'produto', label: 'Produto' },
            { value: 'outros', label: 'Outros' }
          ]
        : [
            { value: 'produto', label: 'Produto' },
            { value: 'aluguel', label: 'Aluguel' },
            { value: 'luz', label: 'Luz' },
            { value: 'outros', label: 'Outros' }
          ];

    const isEntrada = formData.tipo === 'entrada';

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
                    <DollarSign className={isEntrada ? "text-green-500" : "text-red-500"} />
                    {initialData ? (isEntrada ? 'Editar Receita' : 'Editar Despesa') : (isEntrada ? 'Nova Receita' : 'Nova Despesa')}
                </h2>
                <p className="text-gray-400 text-sm mb-6">{initialData ? 'Atualize a movimentação financeira.' : 'Registre uma nova movimentação financeira.'}</p>

                <form onSubmit={handleSubmit} className="space-y-4">

                    {/* Tipo Toggle */}
                    <div className="flex bg-[#121212] p-1 rounded-lg border border-gray-700 mb-4">
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, tipo: 'entrada' })}
                            className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${formData.tipo === 'entrada'
                                    ? 'bg-green-900 text-green-100 shadow'
                                    : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            Entrada
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, tipo: 'saida' })}
                            className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${formData.tipo === 'saida'
                                    ? 'bg-red-900 text-red-100 shadow'
                                    : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            Saída
                        </button>
                    </div>

                    <div>
                        <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Descrição</label>
                        <div className="relative">
                            <FileText size={18} className="absolute left-3 top-3 text-gray-500" />
                            <input
                                type="text"
                                name="descricao"
                                value={formData.descricao}
                                onChange={handleChange}
                                placeholder={isEntrada ? "Ex: Corte do João" : "Ex: Conta de Luz"}
                                className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Valor (R$)</label>
                            <div className="relative">
                                <DollarSign size={18} className="absolute left-3 top-3 text-gray-500" />
                                <input
                                    type="number"
                                    name="valor"
                                    value={formData.valor}
                                    onChange={handleChange}
                                    placeholder="0.00"
                                    step="0.01"
                                    className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Data</label>
                            <div className="relative">
                                <Calendar size={18} className="absolute left-3 top-3 text-gray-500" />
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

                    <div>
                        <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Categoria</label>
                        <div className="relative">
                            <Tag size={18} className="absolute left-3 top-3 text-gray-500" />
                            <select
                                name="categoria"
                                value={formData.categoria}
                                onChange={handleChange}
                                className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none appearance-none"
                                required
                            >
                                    <option value="" disabled>Selecione...</option>
                                    {categorias.map(cat => (
                                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                                    ))}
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
                            className={`px-6 py-2 text-white font-bold rounded-lg hover:brightness-110 shadow-lg transition-all ${isEntrada ? 'bg-green-700 shadow-green-900/20' : 'bg-red-700 shadow-red-900/20'
                                }`}
                        >
                            {initialData ? 'Atualizar' : (isEntrada ? 'Registrar Receita' : 'Registrar Despesa')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NewTransactionModal;
