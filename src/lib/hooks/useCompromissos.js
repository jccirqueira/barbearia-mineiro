import { useState, useEffect, useCallback } from 'react'
import { fetchAPI, insertAPI, updateAPI, deleteAPI } from '../fetchAPI'

export function useCompromissos() {
  const [compromissos, setCompromissos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchCompromissos = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchAPI('compromissos_particulares', 'select=*&order=data_inicio.asc')
      setCompromissos(data || [])
    } catch (e) {
      setError(e.message)
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchCompromissos() }, [fetchCompromissos])

  const createCompromisso = async (compromisso) => {
    const data = await insertAPI('compromissos_particulares', compromisso)
    const novo = Array.isArray(data) ? data[0] : data
    setCompromissos((prev) => [...prev, novo])
    return novo
  }

  const updateCompromisso = async (id, updates) => {
    const data = await updateAPI('compromissos_particulares', id, updates)
    const updated = Array.isArray(data) ? data[0] : data
    setCompromissos((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)))
    return updated
  }

  const deleteCompromisso = async (id) => {
    await deleteAPI('compromissos_particulares', id)
    setCompromissos((prev) => prev.filter((c) => c.id !== id))
  }

  return { compromissos, loading, error, createCompromisso, updateCompromisso, deleteCompromisso, refetch: fetchCompromissos }
}
