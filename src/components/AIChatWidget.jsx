/* eslint-disable react/prop-types */
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User } from 'lucide-react';
import { supabase } from '../lib/supabase';

const AIChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Olá! Sou a IA da Barbearia do Mineiro. 🤖\nPosso te ajudar a agendar um horário ou tirar dúvidas. O que manda?' }
    ]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        const userMsg = { role: 'user', content: inputText };
        setMessages(prev => [...prev, userMsg]);
        setInputText('');
        setIsLoading(true);

        try {
            // Call Supabase Edge Function (Simulated locally for now if not deployed)
            // In real scenario: const { data } = await supabase.functions.invoke('ai-scheduler', { body: { message: inputText } })

            // Simulating network delay and "thinking"
            await new Promise(r => setTimeout(r, 1500));

            let botResponse = { role: 'assistant', content: '' };

            // Simple Rule-Based Logic (Mocking the AI for verifying frontend 1st)
            const lower = userMsg.content.toLowerCase();
            if (lower.includes('horário') || lower.includes('agenda') || lower.includes('cortar')) {
                botResponse.content = "Vou verificar a agenda para você... 📅\n\nTenho estes horários livres para HOJE:\n- 14:00\n- 16:30\n- 19:00\n\nQual prefere?";
            } else if (lower.includes('14') || lower.includes('16') || lower.includes('19')) {
                botResponse.content = `Perfeito! Agendando para ${userMsg.content}... ✂️\n\nConfirmado! Seu nome já está na TV e na lista. Mais alguma coisa?`;

                // Trigger TV update simulation
                const bc = new BroadcastChannel('barber_tv_channel');
                bc.postMessage({
                    type: 'CALL_CLIENT',
                    payload: {
                        cliente: "Cliente Web (IA)",
                        horario: "Agora",
                        status: 'AGENDADO_IA',
                        barbeiro: "Inteligência Artificial"
                    }
                });
                bc.close();

            } else if (lower.includes('preço') || lower.includes('valor')) {
                botResponse.content = "Nossos preços:\n- Corte: R$ 35,00\n- Barba: R$ 30,00\n- Combo: R$ 60,00";
            } else {
                botResponse.content = "Desculpe, ainda estou aprendendo. Pode falar de forma mais direta? Tente 'Quero agendar' ou 'Preços'.";
            }

            setMessages(prev => [...prev, botResponse]);

        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'assistant', content: 'Ops, tive um problema de conexão. Tente novamente.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 font-sans">
            {/* Botão Flutuante */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="bg-gold hover:bg-yellow-600 text-black p-4 rounded-full shadow-2xl transition-all hover:scale-110 flex items-center justify-center animate-bounce-slow"
                >
                    <MessageSquare size={28} fill="currentColor" />
                </button>
            )}

            {/* Janela do Chat */}
            {isOpen && (
                <div className="bg-[#1A1A1A] border border-gray-700 w-80 md:w-96 rounded-2xl shadow-2xl flex flex-col h-[500px] animate-in slide-in-from-bottom-10 fade-in duration-300">

                    {/* Header */}
                    <div className="bg-[#252525] p-4 rounded-t-2xl border-b border-gray-700 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gold rounded-full flex items-center justify-center">
                                <Bot size={24} className="text-black" />
                            </div>
                            <div>
                                <h3 className="text-white font-bold">Assistente Virtual</h3>
                                <p className="text-green-400 text-xs flex items-center gap-1">
                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> Online
                                </p>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white">
                            <X size={20} />
                        </button>
                    </div>

                    {/* Area de mensagens */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-800">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div
                                    className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user'
                                            ? 'bg-gold text-black rounded-tr-none font-medium'
                                            : 'bg-[#2A2A2A] text-gray-200 border border-gray-700 rounded-tl-none'
                                        }`}
                                >
                                    {msg.content}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-[#2A2A2A] p-3 rounded-2xl rounded-tl-none border border-gray-700 flex gap-2 items-center">
                                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-75"></div>
                                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150"></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-700 bg-[#252525] rounded-b-2xl">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder="Digite sua mensagem..."
                                className="flex-1 bg-[#1A1A1A] text-white border border-gray-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-gold placeholder:text-gray-500"
                            />
                            <button
                                type="submit"
                                disabled={!inputText.trim() || isLoading}
                                className="bg-gold text-black p-2 rounded-xl hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <Send size={20} />
                            </button>
                        </div>
                    </form>

                </div>
            )}
        </div>
    );
};

export default AIChatWidget;
