/* eslint-disable react/prop-types */
import { useEffect, useState, useRef } from 'react';
import { fetchAPI } from '../lib/fetchAPI';

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 880
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.3)
    setTimeout(() => {
      const osc2 = ctx.createOscillator()
      const gain2 = ctx.createGain()
      osc2.connect(gain2)
      gain2.connect(ctx.destination)
      osc2.frequency.value = 1100
      osc2.type = 'sine'
      gain2.gain.setValueAtTime(0.3, ctx.currentTime)
      gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3)
      osc2.start(ctx.currentTime)
      osc2.stop(ctx.currentTime + 0.3)
    }, 200)
  } catch {}
}

const todayAppointments = async () => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const iso = (d) => d.toISOString()
    const q = (col, op, v) => `${col}=${op}.${encodeURIComponent(v)}`
    const query = `select=*,cliente:clientes!cliente_id(*),servico:servicos!servico_id(*),barbeiro:perfis_barbeiros!barbeiro_id(*)&${q('data_hora','gte',iso(todayStart))}&${q('data_hora','lte',iso(todayEnd))}&order=data_hora.asc`

    const data = await fetchAPI('agendamentos', query)

    return (data || []).map(a => ({
        nome: a.cliente?.nome || 'Cliente',
        horario: new Date(a.data_hora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        status: a.status === 'pendente' ? 'AGUARDANDO' : a.status === 'confirmado' ? 'EM ATENDIMENTO' : a.status === 'concluido' ? 'CONCLUÍDO' : a.status?.toUpperCase() || 'AGUARDANDO',
        barbeiro: a.barbeiro?.nome || 'Barbeiro',
    }));
};

const TVPanel = () => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [clientes, setClientes] = useState([]);
    const [notification, setNotification] = useState(null);
    const timeoutRefs = useRef([]);

    useEffect(() => {
        todayAppointments().then(setClientes);
    }, []);

    // Atualizar relógio
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Cleanup timeouts on unmount
    useEffect(() => {
        return () => {
            timeoutRefs.current.forEach(clearTimeout);
        };
    }, []);

    // Communication: Listen to BroadcastChannel events from other tabs
    useEffect(() => {
        const bc = new BroadcastChannel('barber_tv_channel');

        bc.onmessage = (event) => {
            if (event.data.type === 'CALL_CLIENT') {
                playBeep()
                const newAppt = {
                    nome: event.data.payload.cliente,
                    horario: event.data.payload.horario,
                    status: 'CHAMANDO',
                    barbeiro: event.data.payload.barbeiro
                };

                setClientes(prev => [newAppt, ...prev].slice(0, 6));

                const t1 = setTimeout(() => {
                    setClientes(currentList => currentList.map(c =>
                        c.nome === newAppt.nome && c.status === 'CHAMANDO'
                            ? { ...c, status: 'PRÓXIMO' }
                            : c
                    ));
                }, 20000);
                timeoutRefs.current.push(t1);
            } else if (event.data.type === 'PRIVATE_APPOINTMENT') {
                setNotification({
                    titulo: event.data.payload.titulo,
                    barbeiro: event.data.payload.barbeiro,
                    horaFim: event.data.payload.horaFim
                });

                const t2 = setTimeout(() => setNotification(null), 60000);
                timeoutRefs.current.push(t2);
            }
        };

        return () => {
            bc.close();
        };
    }, []);

    return (
        <div className="flex h-screen bg-black overflow-hidden font-sans">
            {/* Left Side - Queue */}
            <div className="w-1/3 bg-barber-card border-r border-gray-800 flex flex-col p-8 relative">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-gold to-yellow-600"></div>

                <header className="mb-10">
                    <h1 className="text-4xl font-black text-white tracking-widest uppercase mb-2">Agenda</h1>
                    <p className="text-gold text-xl font-medium">
                        {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                </header>

                <div className="space-y-6">
                    {clientes.map((cliente, index) => (
                        <div
                            key={index}
                            className={`p-6 rounded-xl border-l-4 shadow-xl transition-all duration-300 ${cliente.status === 'CHAMANDO'
                                ? "bg-[#2A2A2A] border-red-500 animate-blink scale-105 z-10" // Chamando: Pisca em vermelho e cresce
                                : index === 0
                                    ? "bg-[#2A2A2A] border-green-500" // Atual: Verde fixo
                                    : "bg-[#1A1A1A] border-gold opacity-60" // Fila: Dourado escuro
                                }`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-2xl font-bold text-white">{cliente.horario}</span>
                                <span className={`text-xs font-bold px-2 py-1 rounded ${cliente.status === 'CHAMANDO' ? "bg-red-900 text-white animate-pulse" :
                                    index === 0 ? "bg-green-900 text-green-400" : "bg-yellow-900 text-yellow-400"
                                    }`}>
                                    {cliente.status}
                                </span>
                            </div>
                            <h2 className="text-3xl font-bold text-white mb-1">{cliente.nome}</h2>
                            <p className="text-gray-400 text-lg">Barbeiro: {cliente.barbeiro}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-auto pt-8 border-t border-gray-800 text-center">
                    <p className="text-gray-500 text-sm">Agende pelo WhatsApp</p>
                    <p className="text-gold text-2xl font-bold mt-1">(31) 99999-9999</p>
                </div>
            </div>

            {/* Right Side - Media/Promo */}
            <div className="w-2/3 bg-black flex items-center justify-center relative">
                {/* Placeholder for Video or Logo */}
                <div className="text-center opacity-30">
                    <div className="w-64 h-64 border-8 border-gold rounded-full flex items-center justify-center mx-auto mb-6 overflow-hidden bg-black">
                        <img src={`/Mineiro.png?v=${new Date().getTime()}`} alt="Mineiro" className="w-full h-full object-cover" />
                    </div>
                    <h1 className="text-6xl font-black text-white tracking-[1rem]">BARBEARIA</h1>
                    <h2 className="text-4xl font-light text-gold tracking-[0.5rem] mt-4">DO MINEIRO</h2>
                </div>

                {/* Overlay Message (News Ticker style) */}
                <div className={`absolute bottom-0 w-full backdrop-blur-sm p-4 border-t border-gold/20 transition-colors duration-500 ${notification ? 'bg-red-900/40' : 'bg-gold/10'}`}>
                    {notification ? (
                        <div className="flex items-center justify-center gap-4 animate-pulse">
                            <span className="text-gold font-bold text-2xl uppercase">⚠️ AVISO:</span>
                            <p className="text-white text-center text-xl font-light tracking-wider">
                                O barbeiro {notification.barbeiro} está em {notification.titulo}. Retorno previsto: {notification.horaFim}.
                            </p>
                        </div>
                    ) : (
                        <p className="text-white text-center text-xl font-light tracking-wider animate-pulse">
                            Promoção: Corte + Barba por apenas R$ 50,00 toda Terça-feira!
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TVPanel;
