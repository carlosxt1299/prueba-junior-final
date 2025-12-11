import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { toSocioListResponse } from '../types/socio.dto'
import { Button } from './Button'
import Modal from './Modal'
import { Input } from './Input'
import { useAuth } from '../contexts/AuthContext'

export default function SociosListClean({ layout = 'grid' }: { layout?: 'grid' | 'list' }) {
  const { user } = useAuth()
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<any | null>(null)

  const isAdmin = user?.username === (import.meta.env.VITE_ADMIN_USERNAME ?? 'admin')

  async function loadItems() {
    setLoading(true)
    try {
      const res: any[] = await api.get('/api/socios')
      setItems(res.map((r) => toSocioListResponse(r)))
    } catch (err: any) {
      console.error(err)
      setError(err?.message || 'Error fetching socios')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadItems() }, [])
  if (loading) return <div className="text-center py-6">Cargando socios...</div>
  if (error) return <div className="text-red-600">{error}</div>

  async function handleDelete(id: number) {
    if (!confirm('Confirmar eliminación del socio?')) return
    try {
      await api.del(`/api/socios/${id}`)
      setItems((cur) => cur.filter((s) => s.socio_id !== id))
    } catch (err: any) {
      alert('Error eliminando: ' + (err.message || err))
    }
  }

  function openEdit(s: any) {
    setEditing({ ...s })
  }

  async function saveEdit() {
    if (!editing) return
    try {
      const body: any = { nombre_completo: editing.nombre_completo }
      if (typeof editing.saldo_cuenta !== 'undefined') body.saldo_cuenta = Number(editing.saldo_cuenta)
      await api.put(`/api/socios/${editing.socio_id}`, body)
      setEditing(null)
      loadItems()
    } catch (err: any) {
      alert('Error guardando: ' + (err.message || err))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h3 className="text-2xl font-semibold">Socios</h3>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => loadItems()}>
            Refrescar
          </Button>
        </div>
      </div>

      {layout === 'grid' ? (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((s) => (
            <li
              key={s.socio_id}
              className="p-4 border rounded-lg bg-white/60 shadow-sm flex flex-col sm:flex-row sm:justify-between sm:items-center"
            >
              <div className="min-w-0">
                <div className="font-medium text-lg truncate">{s.nombre_completo ?? '—'}</div>
                <div className="text-xs text-slate-500 mt-1">ID: {s.identificacion ?? s.socio_id}</div>
              </div>
              <div className="mt-3 sm:mt-0 text-right flex flex-col items-end gap-2">
                <div className="text-sm text-slate-500">Saldo</div>
                <div className="font-semibold text-xl text-slate-800">Q {Number(s.saldo_cuenta ?? 0).toFixed(2)}</div>
                {isAdmin && (
                  <div className="flex gap-2 mt-2">
                    <Button variant="ghost" className="border" onClick={() => openEdit(s)}>Editar</Button>
                    <Button variant="ghost" className="border border-red-500 text-red-600 hover:bg-red-50" onClick={() => handleDelete(s.socio_id)}>Eliminar</Button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="space-y-3">
          {items.map((s) => (
            <li key={s.socio_id} className="p-4 border rounded-lg bg-white/60 shadow-sm">
              <div className="font-medium text-lg">{s.nombre_completo ?? '—'}</div>
              <div className="text-xs text-slate-500">ID: {s.identificacion ?? s.socio_id}</div>
              <div className="mt-2 text-sm text-slate-600">
                Saldo: <span className="font-semibold">Q {Number(s.saldo_cuenta ?? 0).toFixed(2)}</span>
              </div>
              {isAdmin && (
                <div className="mt-2 flex gap-2">
                  <Button variant="ghost" className="border" onClick={() => openEdit(s)}>Editar</Button>
                  <Button variant="ghost" className="border border-red-500 text-red-600 hover:bg-red-50" onClick={() => handleDelete(s.socio_id)}>Eliminar</Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)}>
        {editing && (
          <div className="p-4">
            <h3 className="text-lg font-semibold">Editar socio</h3>
            <div className="mt-3 space-y-3">
              <div>
                <label className="block text-sm">Nombre completo</label>
                <Input value={editing.nombre_completo ?? ''} onChange={(e: any) => setEditing((ed: any) => ({ ...ed, nombre_completo: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm">Saldo (Q)</label>
                <Input value={String(editing.saldo_cuenta ?? '')} onChange={(e: any) => setEditing((ed: any) => ({ ...ed, saldo_cuenta: e.target.value }))} />
              </div>
              <div className="flex justify-center gap-2">
                <Button variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
                <Button onClick={saveEdit}>Guardar</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
