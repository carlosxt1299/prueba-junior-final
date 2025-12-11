import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

export default function TransaccionForm() {
  const { token } = useAuth()
  const [socioId, setSocioId] = useState('')
  const [tipo, setTipo] = useState<'DEPOSITO'|'RETIRO'>('DEPOSITO')
  const [monto, setMonto] = useState('')
  const [msg, setMsg] = useState('')

  async function submit(e?: React.FormEvent) {
    e?.preventDefault()
    setMsg('')
    try {
      const headers: Record<string,string> = { 'Content-Type': 'application/json' }
      if (token) headers['Authorization'] = `Bearer ${token}`
      const res = await fetch('/api/transaccion', {
        method: 'POST',
        headers,
        body: JSON.stringify({ socio_id: Number(socioId), tipo_transaccion: tipo, monto: Number(monto) }),
        credentials: 'include'
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.message || res.statusText || 'Error')

      setMsg('Transacción realizada con éxito')
      setMonto('')
      setSocioId('')
    } catch (err: any) {
      setMsg('Error: ' + (err.message || err))
      console.error(err)
    }
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-3 p-4 bg-white rounded-md shadow">
      <div>
        <label className="block text-sm">Socio ID</label>
        <input className="w-full border rounded px-2 py-1" value={socioId} onChange={e => setSocioId(e.target.value)} required />
      </div>

      <div>
        <label className="block text-sm">Tipo</label>
        <select className="w-full border rounded px-2 py-1" value={tipo} onChange={e => setTipo(e.target.value as any)}>
          <option value="DEPOSITO">Depósito</option>
          <option value="RETIRO">Retiro</option>
        </select>
      </div>

      <div>
        <label className="block text-sm">Monto</label>
        <input type="number" step="0.01" className="w-full border rounded px-2 py-1" value={monto} onChange={e => setMonto(e.target.value)} required />
      </div>

      {/* no API key required in UI; JWT authentication is sufficient */}

      <div>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded" type="submit">Enviar</button>
      </div>
      {msg && <p className="text-sm mt-2">{msg}</p>}
    </form>
  )
}
