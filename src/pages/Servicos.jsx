/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Scissors, Clock, DollarSign, Plus, Loader2 } from 'lucide-react';
import { useServicos } from '../lib/hooks/useServicos';
import { useToast } from '../contexts/ToastContext';
import NewServiceModal from '../components/NewServiceModal';

const Servicos = () => {
    const { servicos, loading, error, createServico, updateServico, deleteServico } = useServicos();
    const toast = useToast();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingService, setEditingService] = useState(null);

    const handleSaveService = async (serviceData) => {
        try {
            if (editingService) {
                await updateServico(editingService.id, serviceData);
                toast.success('Serviço atualizado!');
            } else {
                await createServico(serviceData);
                toast.success('Serviço criado com sucesso!');
            }
            setIsModalOpen(false);
            setEditingService(null);
        } catch (err) {
            toast.error(err.message);
        }
    };

    const handleEditClick = (servico) => {
        setEditingService(servico);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Tem certeza que deseja excluir este serviço?")) {
            try {
                await deleteServico(id);
                toast.success('Serviço excluído.');
            } catch (err) {
                toast.error(err.message);
            }
        }
    };

    const openNewModal = () => {
        setEditingService(null);
        setIsModalOpen(true);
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
                Erro ao carregar serviços: {error}
            </div>
        )
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                    <Scissors className="text-gold" /> Serviços & Preços
                </h1>
                <button
                    onClick={openNewModal}
                    className="bg-gold hover:brightness-110 text-black font-bold px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg hover:shadow-gold/20 cursor-pointer"
                >
                    <Plus size={20} /> Novo Serviço
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {servicos.map((servico) => (
                    <div key={servico.id} className="bg-barber-card p-6 rounded-xl border border-gray-800 hover:border-gold transition-all hover:translate-y-[-2px] group">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-[#252525] rounded-lg text-gold group-hover:bg-gold group-hover:text-black transition-colors">
                                <Scissors size={24} />
                            </div>
                            <span className="bg-gray-800 text-gray-300 text-xs font-bold px-2 py-1 rounded uppercase">
                                {servico.categoria || 'Outros'}
                            </span>
                        </div>

                        <h3 className="text-xl font-bold text-white mb-2">{servico.nome}</h3>

                        <div className="space-y-2 mb-6">
                            <div className="flex items-center text-gray-400 text-sm">
                                <Clock size={16} className="mr-2 text-gray-600" />
                                {servico.duracao_minutos} min
                            </div>
                            <div className="flex items-center text-gray-400 text-sm">
                                <DollarSign size={16} className="mr-2 text-gray-600" />
                                Preço fixo
                            </div>
                        </div>

                        <span className="text-2xl font-bold text-gold">
                            R$ {Number(servico.preco).toFixed(2).replace('.', ',')}
                        </span>
                        <div className="flex gap-3 mt-2">
                            <button
                                onClick={() => handleEditClick(servico)}
                                className="text-sm text-gray-500 hover:text-white hover:underline"
                            >
                                Editar
                            </button>
                            <button
                                onClick={() => handleDelete(servico.id)}
                                className="text-sm text-red-900 hover:text-red-500 hover:underline"
                            >
                                Excluir
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {servicos.length === 0 && !loading && (
                <div className="text-center text-gray-500 py-12">
                    Nenhum serviço cadastrado ainda.
                </div>
            )}

            <NewServiceModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingService(null) }}
                onSave={handleSaveService}
                initialData={editingService}
            />
        </div >
    );
};

export default Servicos;
