import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

export default function SocioList() {
  const { token } = useAuth()
  const [socios, setSocios] = useState<Array<any>>([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    let mounted = true
    setLoading(true)
    fetch('/api/socios', {
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'include'
    })
      .then(async (res) => {
        if (!res.ok) {
          const txt = await res.text().catch(() => '')
          throw new Error(txt || res.statusText)
        }
        return res.json()
      })
      .then((data) => mounted && setSocios(data))
      .catch((err) => {
        console.error('SocioList error:', err)
        if (mounted) setError(err.message || 'Error fetching socios')
      })
      .finally(() => mounted && setLoading(false))
    return () => {
      mounted = false
    }
  }, [token])

  const filtered = socios.filter((s) => (s.nombre_completo || '').toLowerCase().includes(q.toLowerCase()))

  if (!token) return <div className="p-4">Inicia sesión para ver socios.</div>
  if (loading) return <div className="p-4">Cargando socios...</div>
  if (error) return <div className="p-4 text-red-600">{error}</div>

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Socios</h2>
        <input
          className="border rounded px-3 py-1"
          placeholder="Buscar por nombre"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        {filtered.map((s: any) => (
          <div key={s.socio_id} className="bg-white rounded-lg shadow p-4 flex justify-between items-center">
            <div>
              <div className="font-semibold text-gray-800 truncate">{s.nombre_completo}</div>
              <div className="text-xs text-gray-500">ID: {s.socio_id}</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Saldo</div>
              <div className="font-bold text-lg">${Number(s.saldo_cuenta || 0).toFixed(2)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
