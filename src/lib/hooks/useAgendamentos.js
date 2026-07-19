import { useState, useEffect, useCallback } from 'react'
import { fetchAPI, insertAPI, updateAPI, deleteAPI } from '../fetchAPI'

export function useAgendamentos(filtroStatus = null) {
  const [agendamentos, setAgendamentos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchAgendamentos = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      let q = 'select=*,cliente:clientes!cliente_id(*),servico:servicos!servico_id(*),barbeiro:perfis_barbeiros!barbeiro_id(*)&order=data_hora.asc'
      if (filtroStatus && filtroStatus !== 'todos') {
        q += `&status=eq.${filtroStatus}`
      }
      const data = await fetchAPI('agendamentos', q)
      setAgendamentos(data || [])
    } catch (e) {
      setError(e.message)
    }
    setLoading(false)
  }, [filtroStatus])

  useEffect(() => { fetchAgendamentos() }, [fetchAgendamentos])

  const createAgendamento = async (agendamento) => {
    const data = await insertAPI('agendamentos', agendamento)
    setAgendamentos((prev) => [...prev, ...(Array.isArray(data) ? data : [data])])
    return data
  }

  const updateAgendamento = async (id, updates) => {
    const data = await updateAPI('agendamentos', id, updates)
    const updated = Array.isArray(data) ? data[0] : data
    setAgendamentos((prev) => prev.map((a) => (a.id === id ? { ...a, ...updated } : a)))
    return updated
  }

  const deleteAgendamento = async (id) => {
    await deleteAPI('agendamentos', id)
    setAgendamentos((prev) => prev.filter((a) => a.id !== id))
  }

  return { agendamentos, loading, error, createAgendamento, updateAgendamento, deleteAgendamento, refetch: fetchAgendamentos }
}
