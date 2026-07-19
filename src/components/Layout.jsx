/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Tv, Calendar, DollarSign, Scissors, LogOut, Briefcase, Menu, X, Users, Clock } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useTheme } from '../contexts/ThemeContext';
import { fetchAPI, insertAPI } from '../lib/fetchAPI';
import NewAppointmentModal from './NewAppointmentModal';

const SidebarItem = ({ icon: Icon, label, to, active, onClick }) => {
    return (
        <Link
            to={to}
            onClick={onClick}
            className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200",
                active
                    ? "bg-gold text-black font-bold"
                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
            )}
        >
            <Icon size={20} />
            <span>{label}</span>
        </Link>
    );
};

const Layout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { profile, signOut } = useAuth();
    const toast = useToast();
    const { dark, toggle: toggleTheme } = useTheme();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleSaveAppointment = async (data) => {
        try {
            const servicos = await fetchAPI('servicos', `id=eq.${data.servico_id}&limit=1`)
            const servico = (servicos || [])[0]
            if (!servico) throw new Error('Serviço não encontrado')

            const dataInicio = new Date(`${data.data}T${data.hora}:00`)
            const dataFim = new Date(dataInicio.getTime() + (servico.duracao_minutos || 30) * 60000)

            const iso = (d) => d.toISOString()
            const margem = 60 * 60000
            const janelaInicio = new Date(dataInicio.getTime() - margem)
            const janelaFim = new Date(dataInicio.getTime() + margem)

            const ocupados = await fetchAPI('agendamentos',
                `select=id&barbeiro_id=eq.${data.barbeiro_id}&data_hora=gte.${encodeURIComponent(iso(janelaInicio))}&data_hora=lte.${encodeURIComponent(iso(janelaFim))}`)

            if ((ocupados || []).length > 0) {
                toast.warning('Este horário já está ocupado. Escolha outro.')
                return
            }

            const indisponivel = await fetchAPI('horarios_indisponiveis',
                `select=id,motivo&barbeiro_id=eq.${data.barbeiro_id}&data_inicio=lte.${encodeURIComponent(iso(dataFim))}&data_fim=gte.${encodeURIComponent(iso(dataInicio))}&limit=1`)

            if ((indisponivel || []).length > 0) {
                const motivo = indisponivel[0].motivo
                toast.warning(motivo ? `Barbeiro indisponível: ${motivo}` : 'Barbeiro indisponível neste horário.')
                return
            }

            let cliente
            if (data.cliente_id) {
                const found = await fetchAPI('clientes', `id=eq.${data.cliente_id}&limit=1`)
                cliente = (found || [])[0]
            }
            if (!cliente) {
                const existing = await fetchAPI('clientes', `telefone_whatsapp=eq.${encodeURIComponent(data.whatsapp || data.nomeCliente)}&limit=1`)
                cliente = (existing || [])[0]
            }
            if (!cliente) {
                cliente = await insertAPI('clientes', {
                    nome: data.nomeCliente,
                    telefone_whatsapp: data.whatsapp || data.nomeCliente.replace(/\s/g, '').toLowerCase() + '@temp.com',
                })
                cliente = Array.isArray(cliente) ? cliente[0] : cliente
            }

            await insertAPI('agendamentos', {
                cliente_id: cliente.id,
                servico_id: data.servico_id,
                barbeiro_id: data.barbeiro_id,
                data_hora: iso(dataInicio),
                status: 'pendente',
            })

            toast.success('Agendamento criado com sucesso!')
            setIsModalOpen(false)
        } catch (err) {
            toast.error('Erro ao criar agendamento: ' + err.message)
        }
    };

    const handleSignOut = async () => {
        await signOut();
        navigate('/login');
    };

    const closeSidebar = () => setSidebarOpen(false);

    return (
        <div className="flex h-screen bg-barber-bg text-white overflow-hidden">
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 z-30 lg:hidden"
                    onClick={closeSidebar}
                />
            )}

            <aside className={clsx(
                "fixed lg:static inset-y-0 left-0 z-40 w-64 bg-barber-card flex flex-col border-r border-gray-800 transition-transform duration-200 lg:translate-x-0",
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="p-6 border-b border-gray-800 flex items-center gap-2">
                    <div className="w-10 h-10 bg-black border border-gold rounded-full flex items-center justify-center overflow-hidden shrink-0">
                        <img src="/Mineiro.png" alt="Mineiro" className="w-full h-full object-cover" />
                    </div>
                    <h1 className="font-bold text-xl tracking-wider text-gold">MINEIRO</h1>
                    <button onClick={closeSidebar} className="ml-auto lg:hidden text-gray-400 hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <SidebarItem
                        icon={LayoutDashboard}
                        label="Dashboard"
                        to="/"
                        active={location.pathname === '/'}
                        onClick={closeSidebar}
                    />
                    <SidebarItem
                        icon={Calendar}
                        label="Agendamentos"
                        to="/agendamentos"
                        active={location.pathname === '/agendamentos'}
                        onClick={closeSidebar}
                    />
                    <SidebarItem
                        icon={Scissors}
                        label="Serviços"
                        to="/servicos"
                        active={location.pathname === '/servicos'}
                        onClick={closeSidebar}
                    />
                    <SidebarItem
                        icon={DollarSign}
                        label="Financeiro"
                        to="/financeiro"
                        active={location.pathname === '/financeiro'}
                    />
                    <SidebarItem
                        icon={Users}
                        label="Clientes"
                        to="/clientes"
                        active={location.pathname === '/clientes'}
                        onClick={closeSidebar}
                    />
                    <div className="pt-4 mt-4 border-t border-gray-800">
                        <SidebarItem
                            icon={Briefcase}
                            label="Compromissos"
                            to="/compromissos"
                            active={location.pathname === '/compromissos'}
                            onClick={closeSidebar}
                        />
                        <SidebarItem
                            icon={Tv}
                            label="Painel TV"
                            to="/tv"
                            active={location.pathname === '/tv'}
                            onClick={closeSidebar}
                        />
                        <SidebarItem
                            icon={Clock}
                            label="Indisponibilidade"
                            to="/indisponibilidade"
                            active={location.pathname === '/indisponibilidade'}
                            onClick={closeSidebar}
                        />
                    </div>
                </nav>

                <div className="p-4 border-t border-gray-800 space-y-1">
                    <button onClick={toggleTheme}
                        className="flex items-center gap-2 text-gray-500 hover:text-gold transition-colors w-full px-4 py-2 text-sm">
                        {dark ? '☀️' : '🌙'} {dark ? 'Modo Claro' : 'Modo Escuro'}
                    </button>
                    <button
                        onClick={handleSignOut}
                        className="flex items-center gap-2 text-gray-500 hover:text-red-400 transition-colors w-full px-4 py-2"
                    >
                        <LogOut size={18} />
                        <span>Sair</span>
                    </button>
                </div>
            </aside>

            <main className="flex-1 flex flex-col overflow-hidden">
                <header className="flex items-center gap-4 p-4 lg:p-8 border-b lg:border-b-0 border-gray-800">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="lg:hidden text-gray-400 hover:text-white"
                    >
                        <Menu size={24} />
                    </button>
                    <div className="flex-1">
                        <h2 className="text-xl lg:text-2xl font-bold text-white">
                            Olá, {profile?.nome || 'Barbeiro'} 👋
                        </h2>
                        <p className="text-gray-400 text-sm lg:text-base">Visão geral da barbearia hoje.</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-gold text-black font-bold px-3 py-2 lg:px-4 lg:py-2 rounded-lg hover:brightness-110 transition cursor-pointer shadow-lg shadow-gold/20 text-sm lg:text-base shrink-0"
                    >
                        Novo Agendamento
                    </button>
                </header>

                <div className="flex-1 overflow-auto p-4 lg:p-8">
                    <Outlet />
                </div>
            </main>

            <NewAppointmentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveAppointment}
            />
        </div>
    );
};

export default Layout;
