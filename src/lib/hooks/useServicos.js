import { useState, useEffect, useCallback } from 'react'
import { fetchAPI, insertAPI, updateAPI, deleteAPI } from '../fetchAPI'

export function useServicos() {
  const [servicos, setServicos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchServicos = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchAPI('servicos', 'select=*&order=nome')
      setServicos(data || [])
    } catch (e) {
      setError(e.message)
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchServicos() }, [fetchServicos])

  const createServico = async (servico) => {
    const data = await insertAPI('servicos', servico)
    setServicos((prev) => [...prev, ...(Array.isArray(data) ? data : [data])])
    return data
  }

  const updateServico = async (id, updates) => {
    const data = await updateAPI('servicos', id, updates)
    const updated = Array.isArray(data) ? data[0] : data
    setServicos((prev) => prev.map((s) => (s.id === id ? { ...s, ...updated } : s)))
    return updated
  }

  const deleteServico = async (id) => {
    await deleteAPI('servicos', id)
    setServicos((prev) => prev.filter((s) => s.id !== id))
  }

  return { servicos, loading, error, createServico, updateServico, deleteServico, refetch: fetchServicos }
}
