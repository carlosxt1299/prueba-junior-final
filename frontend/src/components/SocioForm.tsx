import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

export default function SocioForm({ onCreated }: { onCreated?: () => void }) {
  const { token } = useAuth()
  const [identificacion, setIdentificacion] = useState('')
  const [nombre, setNombre] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function submit(e?: React.FormEvent) {
    e?.preventDefault()
    setMsg(null)
    if (!identificacion) return setMsg('Identificación requerida')
    setLoading(true)
    try {
      const res = await fetch('/api/socios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ identificacion, nombre_completo: nombre }),
        credentials: 'include'
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.message || res.statusText || 'Error')
      setMsg('Socio creado')
      setIdentificacion('')
      setNombre('')
      onCreated && onCreated()
    } catch (err: any) {
      setMsg('Error: ' + (err.message || err))
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-3 p-4 bg-white rounded-md shadow">
      <h3 className="text-lg font-semibold">Crear socio</h3>
      <div>
        <label className="block text-sm">Identificación</label>
        <input className="w-full border rounded px-2 py-1" value={identificacion} onChange={e => setIdentificacion(e.target.value)} required />
      </div>
      <div>
        <label className="block text-sm">Nombre completo (opcional)</label>
        <input className="w-full border rounded px-2 py-1" value={nombre} onChange={e => setNombre(e.target.value)} />
      </div>
      <div>
        <button className="bg-green-600 text-white px-4 py-2 rounded" type="submit" disabled={loading}>{loading ? 'Creando...' : 'Crear'}</button>
      </div>
      {msg && <p className="text-sm mt-2">{msg}</p>}
    </form>
  )
}
