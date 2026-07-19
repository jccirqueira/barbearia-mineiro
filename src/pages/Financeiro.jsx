/* eslint-disable react/prop-types */
import { useState, useMemo } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownLeft, Loader2, Download, Filter, Pencil, Trash2 } from 'lucide-react';
import { useFinanceiro } from '../lib/hooks/useFinanceiro';
import { useToast } from '../contexts/ToastContext';
import NewTransactionModal from '../components/NewTransactionModal';

const formatDate = (iso) => {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
};

const categoriaLabel = (cat) => {
  const labels = { servico: 'Serviço', produto: 'Produto', aluguel: 'Aluguel', luz: 'Luz', outros: 'Outros' };
  return labels[cat] || cat;
};

const hoje = () => new Date().toISOString().split('T')[0];
const mesPassado = () => { const d = new Date(); d.setMonth(d.getMonth() - 1); return d.toISOString().split('T')[0]; };

const Financeiro = () => {
    const { transacoes, resumo, loading, error, createTransacao, updateTransacao, deleteTransacao } = useFinanceiro();
    const toast = useToast();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState('saida');
    const [editingTransaction, setEditingTransaction] = useState(null);
    const [dataInicio, setDataInicio] = useState(mesPassado);
    const [dataFim, setDataFim] = useState(hoje);

    const filtered = useMemo(() => {
        const inicio = dataInicio ? new Date(dataInicio + 'T00:00:00') : null;
        const fim = dataFim ? new Date(dataFim + 'T23:59:59') : null;
        return transacoes.filter(t => {
            const dt = new Date(t.data_lancamento);
            if (inicio && dt < inicio) return false;
            if (fim && dt > fim) return false;
            return true;
        });
    }, [transacoes, dataInicio, dataFim]);

    const filteredResumo = useMemo(() => {
        const receita = filtered.filter(t => t.tipo === 'entrada').reduce((acc, t) => acc + Number(t.valor), 0);
        const despesa = filtered.filter(t => t.tipo === 'saida').reduce((acc, t) => acc + Number(t.valor), 0);
        return { receita, despesa, lucro: receita - despesa };
    }, [filtered]);

    const exportCSV = () => {
        const rows = [['Descrição', 'Categoria', 'Data', 'Valor', 'Tipo']]
        filtered.forEach(t => {
            rows.push([
                `"${(t.descricao || '').replace(/"/g, '""')}"`,
                categoriaLabel(t.categoria),
                new Date(t.data_lancamento).toLocaleDateString('pt-BR'),
                Number(t.valor).toFixed(2).replace('.', ','),
                t.tipo === 'entrada' ? 'Receita' : 'Despesa',
            ])
        })
        const csv = rows.map(r => r.join(';')).join('\n') + '\n'
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `financeiro_${dataInicio}_a_${dataFim}.csv`
        a.click()
        URL.revokeObjectURL(url)
        toast.success('Relatório exportado!')
    }

    const handleOpenModal = (type) => {
        setModalType(type);
        setIsModalOpen(true);
    };

    const handleSaveTransaction = async (newTransaction) => {
        try {
            const payload = {
                descricao: newTransaction.descricao,
                valor: parseFloat(newTransaction.valor),
                tipo: newTransaction.tipo,
                categoria: newTransaction.categoria,
                data_lancamento: newTransaction.data
                    ? new Date(newTransaction.data).toISOString()
                    : new Date().toISOString(),
            };
            if (editingTransaction) {
                await updateTransacao(editingTransaction.id, payload);
                toast.success('Transação atualizada!');
            } else {
                await createTransacao(payload);
                toast.success(newTransaction.tipo === 'entrada' ? 'Receita registrada!' : 'Despesa registrada!');
            }
            setIsModalOpen(false);
            setEditingTransaction(null);
        } catch (err) {
            toast.error(err.message);
        }
    };

    const handleEdit = (item) => {
        setEditingTransaction(item);
        setModalType(item.tipo);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Excluir esta transação?')) {
            try {
                await deleteTransacao(id);
                toast.success('Transação excluída.');
            } catch (err) {
                toast.error(err.message);
            }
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
                Erro ao carregar financeiro: {error}
            </div>
        )
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                    <Wallet className="text-gold" /> Financeiro
                </h1>
                <div className="flex gap-2">
                    <button
                        onClick={() => handleOpenModal('saida')}
                        className="bg-red-900/50 hover:bg-red-900 border border-red-800 text-red-100 font-bold px-4 py-2 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                    >
                        <ArrowDownLeft size={18} /> Nova Despesa
                    </button>
                    <button
                        onClick={() => handleOpenModal('entrada')}
                        className="bg-green-900/50 hover:bg-green-900 border border-green-800 text-green-100 font-bold px-4 py-2 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                    >
                        <ArrowUpRight size={18} /> Nova Receita
                    </button>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 bg-barber-card p-4 rounded-xl border border-gray-800">
                <div className="flex items-center gap-2 text-sm">
                    <Filter size={16} className="text-gray-400" />
                    <input type="date" value={dataInicio} onChange={e => setDataInicio(e.target.value)}
                        className="bg-[#121212] border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-gold focus:outline-none" />
                    <span className="text-gray-500">até</span>
                    <input type="date" value={dataFim} onChange={e => setDataFim(e.target.value)}
                        className="bg-[#121212] border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:border-gold focus:outline-none" />
                </div>
                <button onClick={exportCSV}
                    className="bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold px-4 py-2 rounded-lg flex items-center gap-2 transition-colors text-sm">
                    <Download size={16} /> Exportar CSV
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-barber-card p-6 rounded-xl border border-gray-800 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <DollarSign size={64} className="text-green-500" />
                    </div>
                    <p className="text-gray-400 text-sm font-bold uppercase">Receita</p>
                    <h3 className="text-3xl font-bold text-green-400 mt-2">
                        R$ {filteredResumo.receita.toFixed(2).replace('.', ',')}
                    </h3>
                </div>

                <div className="bg-barber-card p-6 rounded-xl border border-gray-800 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <DollarSign size={64} className="text-red-500" />
                    </div>
                    <p className="text-gray-400 text-sm font-bold uppercase">Despesas</p>
                    <h3 className="text-3xl font-bold text-red-400 mt-2">
                        R$ {filteredResumo.despesa.toFixed(2).replace('.', ',')}
                    </h3>
                </div>

                <div className="bg-barber-card p-6 rounded-xl border border-gold relative overflow-hidden bg-gradient-to-br from-barber-card to-[#2a2a2a]">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Wallet size={64} className="text-gold" />
                    </div>
                    <p className="text-gold text-sm font-bold uppercase">Lucro Líquido</p>
                    <h3 className="text-3xl font-bold text-white mt-2">
                        R$ {filteredResumo.lucro.toFixed(2).replace('.', ',')}
                    </h3>
                    <div className="flex items-center text-gray-400 text-sm mt-2">
                        {filteredResumo.receita > 0
                            ? `Margem de ${((filteredResumo.lucro / filteredResumo.receita) * 100).toFixed(0)}%`
                            : 'Sem receita'}
                    </div>
                </div>
            </div>

            <div className="bg-barber-card rounded-xl border border-gray-800 overflow-hidden">
                <div className="p-6 border-b border-gray-800 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-white">Lançamentos ({filtered.length})</h3>
                    <span className="text-gray-500 text-sm">
                        {dataInicio && dataFim ? `${new Date(dataInicio+'T00:00:00').toLocaleDateString('pt-BR')} — ${new Date(dataFim+'T00:00:00').toLocaleDateString('pt-BR')}` : 'Todo o período'}
                    </span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-[#1a1a1a] text-gray-400 text-xs uppercase font-bold">
                            <tr>
                                <th className="p-4">Descrição</th>
                                <th className="p-4">Categoria</th>
                                <th className="p-4">Data</th>
                                <th className="p-4 text-right">Valor</th>
                                <th className="p-4 text-center">Tipo</th>
                                <th className="p-4 text-center w-20">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm divide-y divide-gray-800">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-500">
                                        Nenhuma transação no período.
                                    </td>
                                </tr>
                            ) : filtered.map((item) => (
                                <tr key={item.id} className="hover:bg-[#252525] transition-colors">
                                    <td className="p-4 text-white font-medium">{item.descricao}</td>
                                    <td className="p-4 text-gray-400">{categoriaLabel(item.categoria)}</td>
                                    <td className="p-4 text-gray-400">{formatDate(item.data_lancamento)}</td>
                                    <td className={`p-4 text-right font-bold ${item.tipo === 'entrada' ? 'text-green-400' : 'text-red-400'}`}>
                                        R$ {Number(item.valor).toFixed(2).replace('.', ',')}
                                    </td>
                                    <td className="p-4 text-center">
                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${item.tipo === 'entrada' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
                                            }`}>
                                            {item.tipo}
                                        </span>
                                    </td>
                                    <td className="p-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <button onClick={() => handleEdit(item)}
                                                className="text-gray-500 hover:text-white transition-colors p-1" title="Editar">
                                                <Pencil size={16} />
                                            </button>
                                            <button onClick={() => handleDelete(item.id)}
                                                className="text-gray-500 hover:text-red-500 transition-colors p-1" title="Excluir">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <NewTransactionModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingTransaction(null) }}
                onSave={handleSaveTransaction}
                initialType={modalType}
                initialData={editingTransaction}
            />
        </div>
    );
};

export default Financeiro;
