import { useEffect, useState } from 'react'
import { Card } from './Card'
import { Input } from './Input'
import { Button } from './Button'
import Modal from './Modal'
import { useAuth } from '../contexts/AuthContext'

type Extra = { key: string; value: string }

export function UserProfile({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useAuth()
  const [extras, setExtras] = useState<Extra[]>([])
  const [k, setK] = useState('')
  const [v, setV] = useState('')

  const storageKey = `user_extras_${user?.id ?? 'anon'}`

  useEffect(() => {
    if (!user) return
    const raw = localStorage.getItem(storageKey)
    if (raw) setExtras(JSON.parse(raw))
  }, [user])

  useEffect(() => {
    if (!user) return
    localStorage.setItem(storageKey, JSON.stringify(extras))
  }, [extras, user])

  function addExtra(e?: React.FormEvent) {
    e?.preventDefault()
    if (!k) return
    setExtras((s) => [...s, { key: k, value: v }])
    setK('')
    setV('')
  }

  return (
    <Modal open={open} onClose={onClose}>
      <Card>
        <div className="flex justify-between items-start">
          <h3 className="text-xl font-bold">Perfil de usuario</h3>
          <div className="text-sm text-slate-500">ID: {user?.id ?? '—'}</div>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-sm text-slate-600">Usuario (no editable)</label>
            <div className="mt-1 p-2 border rounded bg-slate-50">{user?.username}</div>
          </div>

          <div>
            <label className="block text-sm text-slate-600">Información adicional (solo agregar)</label>
            <form onSubmit={addExtra} className="mt-2 flex gap-2">
              <Input placeholder="clave (ej: nombre_completo)" value={k} onChange={(e) => setK(e.target.value)} />
              <Input placeholder="valor" value={v} onChange={(e) => setV(e.target.value)} />
              <Button type="submit">Agregar</Button>
            </form>
          </div>

          <div>
            <label className="block text-sm text-slate-600">Extras registrados (no se pueden eliminar)</label>
            <ul className="mt-2 space-y-2">
              {extras.length === 0 && <li className="text-sm text-slate-500">No hay extras.</li>}
              {extras.map((ex, idx) => (
                <li key={idx} className="p-2 border rounded flex justify-between items-center">
                  <div>
                    <div className="font-medium">{ex.key}</div>
                    <div className="text-sm text-slate-600">{ex.value}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-center">
            <Button variant="ghost" onClick={onClose}>Cerrar</Button>
          </div>
        </div>
      </Card>
    </Modal>
  )
}

export default UserProfile
