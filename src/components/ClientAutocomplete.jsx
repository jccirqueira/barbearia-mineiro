import { useState, useEffect, useRef } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { fetchAPI } from '../lib/fetchAPI';

const ClientAutocomplete = ({ onSelect, placeholder }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [selected, setSelected] = useState(false);
    const inputRef = useRef(null);
    const dropdownRef = useRef(null);
    const debounceRef = useRef(null);

    useEffect(() => {
        if (selected) return;
        if (query.length < 2) {
            setResults([]);
            setIsOpen(false);
            setLoading(false);
            return;
        }
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(async () => {
            setLoading(true);
            try {
                const data = await fetchAPI('clientes',
                    `or=(nome.ilike.*${encodeURIComponent(query)}*,telefone_whatsapp.ilike.*${encodeURIComponent(query)}*)&order=nome&limit=8`);
                const arr = data || [];
                setResults(arr);
                setIsOpen(arr.length > 0);
            } catch {
                setResults([]);
                setIsOpen(false);
            }
            setLoading(false);
        }, 300);
    }, [query, selected]);

    useEffect(() => {
        const handle = (e) => {
            if (
                dropdownRef.current && !dropdownRef.current.contains(e.target) &&
                inputRef.current && !inputRef.current.contains(e.target)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handle);
        return () => document.removeEventListener('mousedown', handle);
    }, []);

    const handleSelect = (client) => {
        setQuery(client.nome);
        setSelected(true);
        setIsOpen(false);
        onSelect(client);
        inputRef.current?.blur();
    };

    const handleChange = (e) => {
        const v = e.target.value;
        setQuery(v);
        setSelected(false);
        setIsOpen(false);
        onSelect(null);
    };

    const reset = () => {
        setQuery('');
        setSelected(false);
        setResults([]);
        setIsOpen(false);
    };

    return (
        <div className="relative">
            <div className="relative">
                <Search size={18} className="absolute left-3 top-3 text-gray-500 pointer-events-none" />
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={handleChange}
                    onFocus={() => { if (results.length > 0 && !selected) setIsOpen(true); }}
                    placeholder={placeholder || 'Buscar cliente por nome ou telefone...'}
                    className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2.5 pl-10 pr-10 text-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                    autoComplete="off"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {loading ? (
                        <Loader2 size={16} className="animate-spin text-gold" />
                    ) : query && !selected ? (
                        <button type="button" onClick={reset} className="text-gray-500 hover:text-white text-lg leading-none">&times;</button>
                    ) : null}
                </div>
            </div>
            {isOpen && results.length > 0 && (
                <div
                    ref={dropdownRef}
                    className="absolute z-50 mt-1 w-full bg-[#1E1E1E] border border-gray-700 rounded-lg shadow-xl max-h-60 overflow-auto"
                >
                    {results.map(client => (
                        <button
                            key={client.id}
                            type="button"
                            onClick={() => handleSelect(client)}
                            className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-[#252525] transition-colors text-left"
                        >
                            <div className="w-8 h-8 bg-[#252525] rounded-full flex items-center justify-center text-gold font-bold text-xs shrink-0">
                                {client.nome?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-white text-sm font-medium truncate">{client.nome}</p>
                                <p className="text-gray-500 text-xs truncate">{client.telefone_whatsapp}</p>
                            </div>
                        </button>
                    ))}
                </div>
            )}
            {!isOpen && query.length >= 2 && !loading && !selected && results.length === 0 && (
                <div className="absolute z-50 mt-1 w-full bg-[#1E1E1E] border border-gray-700 rounded-lg shadow-xl p-3">
                    <p className="text-gray-500 text-sm text-center">Nenhum cliente encontrado.</p>
                    <p className="text-gray-600 text-xs text-center mt-1">Preencha os dados para cadastrar um novo.</p>
                </div>
            )}
        </div>
    );
};

export default ClientAutocomplete;
