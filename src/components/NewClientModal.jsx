/* eslint-disable react/prop-types */
import { useState } from 'react';
import { X, User, Phone } from 'lucide-react';

const NewClientModal = ({ isOpen, onClose, onSave }) => {
  if (!isOpen) return null;

  const [formData, setFormData] = useState({ nome: '', telefone_whatsapp: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-barber-card border border-gray-800 rounded-xl w-full max-w-md shadow-2xl p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
          <X size={24} />
        </button>

        <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <User className="text-gold" /> Novo Cliente
        </h2>
        <p className="text-gray-400 text-sm mb-6">Cadastre um novo cliente na barbearia.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Nome</label>
            <div className="relative">
              <User size={18} className="absolute left-3 top-3 text-gray-500" />
              <input
                type="text"
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                placeholder="Nome do cliente"
                className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-400 text-xs font-bold uppercase mb-1">WhatsApp</label>
            <div className="relative">
              <Phone size={18} className="absolute left-3 top-3 text-gray-500" />
              <input
                type="tel"
                name="telefone_whatsapp"
                value={formData.telefone_whatsapp}
                onChange={handleChange}
                placeholder="(31) 99999-9999"
                className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-gold focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white font-bold transition-colors">
              Cancelar
            </button>
            <button type="submit" className="px-6 py-2 bg-gold text-black font-bold rounded-lg hover:brightness-110 shadow-lg shadow-gold/20 transition-all">
              Cadastrar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewClientModal;
