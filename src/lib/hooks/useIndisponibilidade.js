import { useState, useEffect, useCallback } from 'react'
import { fetchAPI, insertAPI, deleteAPI } from '../fetchAPI'

export function useIndisponibilidade() {
  const [periodos, setPeriodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchPeriodos = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchAPI('horarios_indisponiveis', 'select=*&order=data_inicio.asc')
      setPeriodos(data || [])
    } catch (e) {
      setError(e.message)
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchPeriodos() }, [fetchPeriodos])

  const createPeriodo = async (periodo) => {
    const data = await insertAPI('horarios_indisponiveis', periodo)
    const novo = Array.isArray(data) ? data[0] : data
    setPeriodos((prev) => [...prev, novo])
    return novo
  }

  const deletePeriodo = async (id) => {
    await deleteAPI('horarios_indisponiveis', id)
    setPeriodos((prev) => prev.filter((p) => p.id !== id))
  }

  return { periodos, loading, error, createPeriodo, deletePeriodo, refetch: fetchPeriodos }
}
