import { useState, useEffect, useCallback } from 'react'
import { fetchAPI, insertAPI, updateAPI, deleteAPI } from '../fetchAPI'

export function useFinanceiro() {
  const [transacoes, setTransacoes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [resumo, setResumo] = useState({ receita: 0, despesa: 0, lucro: 0 })

  const fetchTransacoes = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchAPI('financeiro', 'select=*&order=data_lancamento.desc')
      setTransacoes(data || [])
      const receita = (data || []).filter((t) => t.tipo === 'entrada').reduce((acc, t) => acc + Number(t.valor), 0)
      const despesa = (data || []).filter((t) => t.tipo === 'saida').reduce((acc, t) => acc + Number(t.valor), 0)
      setResumo({ receita, despesa, lucro: receita - despesa })
    } catch (e) {
      setError(e.message)
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchTransacoes() }, [fetchTransacoes])

  const createTransacao = async (transacao) => {
    const data = await insertAPI('financeiro', transacao)
    const nova = Array.isArray(data) ? data[0] : data
    setTransacoes((prev) => [nova, ...prev])
    return nova
  }

  const updateTransacao = async (id, updates) => {
    const data = await updateAPI('financeiro', id, updates)
    const updated = Array.isArray(data) ? data[0] : data
    setTransacoes((prev) => prev.map((t) => (t.id === id ? { ...t, ...updated } : t)))
    return updated
  }

  const deleteTransacao = async (id) => {
    await deleteAPI('financeiro', id)
    setTransacoes((prev) => prev.filter((t) => t.id !== id))
  }

  return { transacoes, resumo, loading, error, createTransacao, updateTransacao, deleteTransacao, refetch: fetchTransacoes }
}
