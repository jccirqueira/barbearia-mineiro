const SB_URL = import.meta.env.VITE_SUPABASE_URL
const SB_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

function getToken() {
  try {
    const projectRef = SB_URL?.replace('https://', '').split('.')[0]
    const raw = localStorage.getItem(`sb-${projectRef}-auth-token`)
    if (!raw) return SB_KEY
    const parsed = JSON.parse(raw)
    return parsed?.access_token || SB_KEY
  } catch {
    return SB_KEY
  }
}

async function request(method, table, query, body) {
  const token = getToken()
  const url = `${SB_URL}/rest/v1/${table}?${query || ''}`
  const ac = new AbortController()
  const timer = setTimeout(() => ac.abort(), 15000)

  try {
    const res = await fetch(url, {
      method,
      headers: {
        apikey: SB_KEY,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...(method === 'GET' ? {} : { Prefer: 'return=representation' }),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: ac.signal,
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`${res.status}: ${text.slice(0, 120)}`)
    }

    if (method === 'DELETE') return null
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

export function fetchAPI(table, query) {
  return request('GET', table, query)
}

export function insertAPI(table, data) {
  return request('POST', table, '', data)
}

export function updateAPI(table, id, data) {
  return request('PATCH', table, `id=eq.${id}`, data)
}

export function deleteAPI(table, id) {
  return request('DELETE', table, `id=eq.${id}`)
}
