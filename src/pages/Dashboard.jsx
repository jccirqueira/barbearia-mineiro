/* eslint-disable react/prop-types */
import { useState, useEffect } from 'react';
import { DollarSign, Users, CalendarCheck, TrendingUp, Loader2, RefreshCw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { fetchAPI } from '../lib/fetchAPI';

const StatCard = ({ title, value, icon: Icon, trend }) => (
    <div className="bg-barber-card p-6 rounded-xl border border-gray-800 shadow-lg">
        <div className="flex justify-between items-start mb-4">
            <div>
                <p className="text-gray-400 text-sm font-medium">{title}</p>
                <h3 className="text-2xl font-bold text-white mt-1">{value}</h3>
            </div>
            <div className="p-3 bg-[#2a2a2a] rounded-lg text-gold">
                <Icon size={24} />
            </div>
        </div>
        {trend && (
            <div className="flex items-center text-green-400 text-sm gap-1">
                <TrendingUp size={16} />
                <span>{trend} vs ontem</span>
            </div>
        )}
    </div>
);

const AppointmentItem = ({ client, time, service, status }) => (
    <div className="flex items-center justify-between p-4 bg-[#252525] rounded-lg border border-gray-800 mb-3">
        <div className="flex items-center gap-4">
            <div className="text-center min-w-[50px]">
                <p className="text-gold font-bold">{time}</p>
            </div>
            <div>
                <p className="font-bold text-white">{client}</p>
                <p className="text-xs text-gray-400">{service}</p>
            </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${status === 'confirmado' ? 'bg-green-900 text-green-300' :
            status === 'pendente' ? 'bg-yellow-900 text-yellow-300' : 'bg-gray-700'
            }`}>
            {status.toUpperCase()}
        </span>
    </div>
);

const Dashboard = () => {
    const [stats, setStats] = useState({ faturamento: 0, agendamentos: 0, novosClientes: 0 });
    const [proximos, setProximos] = useState([]);
    const [ocupacao, setOcupacao] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState(null);

    const fetchDashboard = async () => {
        setLoading(true)
        setErro(null)

        try {
            const todayStart = new Date();
            todayStart.setHours(0, 0, 0, 0);
            const todayEnd = new Date();
            todayEnd.setHours(23, 59, 59, 999);
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const iso = (d) => d.toISOString()
            const q = (col, op, v) => `${col}=${op}.${encodeURIComponent(v)}`

            const exec = (table, query) =>
                fetchAPI(table, query)
                    .then(data => ({ ok: true, data }))
                    .catch(e => ({ ok: false, error: e.message }))

            const results = await Promise.all([
                exec('financeiro', `select=valor&${q('data_lancamento','gte',iso(todayStart))}&${q('data_lancamento','lte',iso(todayEnd))}&tipo=eq.entrada`),
                exec('agendamentos', `select=id&${q('data_hora','gte',iso(todayStart))}&${q('data_hora','lte',iso(todayEnd))}`),
                exec('clientes', `select=id&${q('created_at','gte',iso(thirtyDaysAgo))}`),
                exec('agendamentos', `select=*,cliente:clientes!cliente_id(nome),servico:servicos!servico_id(nome)&${q('data_hora','gte',iso(new Date()))}&order=data_hora.asc&limit=4`),
                exec('agendamentos', `select=data_hora&${q('data_hora','gte',iso(todayStart))}&${q('data_hora','lte',iso(todayEnd))}`),
            ])

            const faturamento = (results[0].data || []).reduce((acc, t) => acc + Number(t.valor || 0), 0)
            setStats({
                faturamento,
                agendamentos: (results[1].data || []).length,
                novosClientes: (results[2].data || []).length,
            })
            setProximos(results[3].data || [])

            const agendamentosHojeTodos = results[4].data || []
            const horas = Array.from({ length: 11 }, (_, i) => ({
                name: `${(i + 8).toString().padStart(2, '0')}h`,
                agendamentos: agendamentosHojeTodos.filter(a => new Date(a.data_hora).getHours() === i + 8).length
            }))
            setOcupacao(horas)
            setLoading(false)
        } catch (e) {
            setErro(e.message)
            setLoading(false)
        }
    }

    useEffect(() => { fetchDashboard() }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 size={32} className="animate-spin text-gold" />
            </div>
        )
    }

    if (erro) {
        return (
            <div className="bg-barber-card p-6 rounded-xl border border-red-800/50 text-center max-w-lg mx-auto mt-12">
                <p className="text-red-400 font-bold text-lg mb-2">Erro ao carregar dados</p>
                <p className="text-gray-400 text-sm mb-4">{erro}</p>
                <p className="text-gray-500 text-xs mb-4">
                    Verifique se o Supabase está ativo e o script SQL foi executado. Se persistir, recarregue a página.
                </p>
                <div className="flex gap-3 justify-center">
                    <button
                        onClick={fetchDashboard}
                        className="bg-gold text-black font-bold px-4 py-2 rounded-lg hover:brightness-110 transition inline-flex items-center gap-2"
                    >
                        <RefreshCw size={16} />
                        Tentar novamente
                    </button>
                    <button
                        onClick={() => window.location.reload()}
                        className="bg-gray-800 text-gray-300 font-bold px-4 py-2 rounded-lg hover:bg-gray-700 transition"
                    >
                        Recarregar página
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Faturamento Hoje"
                    value={`R$ ${stats.faturamento.toFixed(2).replace('.', ',')}`}
                    icon={DollarSign}
                />
                <StatCard
                    title="Agendamentos Hoje"
                    value={stats.agendamentos}
                    icon={CalendarCheck}
                />
                <StatCard
                    title="Novos Clientes (30d)"
                    value={stats.novosClientes}
                    icon={Users}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-barber-card p-6 rounded-xl border border-gray-800">
                    <h3 className="text-lg font-bold text-white mb-6">Ocupação Diária</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={ocupacao}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1E1E1E', border: '1px solid #333' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Bar dataKey="agendamentos" fill="#C5A059" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-barber-card p-6 rounded-xl border border-gray-800">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-white">Próximos Clientes</h3>
                        <button className="text-sm text-gold hover:underline">Ver todos</button>
                    </div>
                    <div className="space-y-2">
                        {proximos.length === 0 ? (
                            <p className="text-gray-500 text-center py-4">Nenhum agendamento hoje.</p>
                        ) : proximos.map((item) => (
                            <AppointmentItem
                                key={item.id}
                                client={item.cliente?.nome || 'Cliente'}
                                time={new Date(item.data_hora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                service={item.servico?.nome || 'Serviço'}
                                status={item.status}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
