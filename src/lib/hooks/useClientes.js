import { useState, useEffect, useCallback } from 'react'
import { fetchAPI, insertAPI } from '../fetchAPI'

export function useClientes() {
  const [clientes, setClientes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchClientes = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchAPI('clientes', 'select=*&order=nome')
      setClientes(data || [])
    } catch (e) {
      setError(e.message)
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchClientes() }, [fetchClientes])

  const createCliente = async (cliente) => {
    const telefone = cliente.telefone_whatsapp || cliente.telefone
    const data = await insertAPI('clientes', { ...cliente, telefone_whatsapp: telefone })
    const novo = Array.isArray(data) ? data[0] : data
    setClientes((prev) => {
      const idx = prev.findIndex((c) => c.id === novo.id)
      if (idx >= 0) {
        const updated = [...prev]
        updated[idx] = novo
        return updated
      }
      return [...prev, novo]
    })
    return novo
  }

  const findClienteByTelefone = async (telefone) => {
    const data = await fetchAPI('clientes', `telefone_whatsapp=eq.${encodeURIComponent(telefone)}&limit=1`)
    return (data || [])[0] || null
  }

  return { clientes, loading, error, createCliente, findClienteByTelefone, refetch: fetchClientes }
}
