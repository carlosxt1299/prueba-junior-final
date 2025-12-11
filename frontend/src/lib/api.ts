export const API_BASE = import.meta.env.VITE_API_URL ?? '' // use '' so Vite proxy handles /api and /auth in dev

type RequestOpts = RequestInit & { query?: Record<string, string | number | undefined> }

let authToken: string | null = typeof window !== 'undefined' ? localStorage.getItem('token') : null

export function setAuthToken(token?: string | null) {
  authToken = token ?? null
  try {
    if (typeof window !== 'undefined') {
      if (token) localStorage.setItem('token', token)
      else localStorage.removeItem('token')
    }
  } catch (e) {
    // ignore
  }
}

export function getAuthToken() {
  return authToken
}

function buildUrl(path: string, query?: Record<string, string | number | undefined>) {
  let url = API_BASE + path
  if (query) {
    const params = new URLSearchParams()
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined) params.append(k, String(v))
    })
    const qs = params.toString()
    if (qs) url += `?${qs}`
  }
  return url
}

async function request<T = any>(path: string, opts: RequestOpts = {}): Promise<T> {
  const { query, ...rest } = opts
  const url = buildUrl(path, query)
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(rest.headers as Record<string, string> | undefined),
  }
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`

  const res = await fetch(url, {
    credentials: 'include', // keep by default; backend cookie auth will work via proxy
    headers,
    ...rest,
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    const err: any = new Error(`API Error ${res.status}: ${text || res.statusText}`)
    err.status = res.status
    err.body = text
    throw err
  }

  // try to parse json, otherwise return empty
  const contentType = res.headers.get('content-type')
  if (contentType && contentType.includes('application/json')) {
    return res.json()
  }
  return (await res.text()) as unknown as T
}

export const api = {
  get: <T = any>(path: string, query?: Record<string, string | number | undefined>) => request<T>(path, { method: 'GET', query }),
  post: <T = any>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  put: <T = any>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  del: <T = any>(path: string) => request<T>(path, { method: 'DELETE' }),
}

export default api
