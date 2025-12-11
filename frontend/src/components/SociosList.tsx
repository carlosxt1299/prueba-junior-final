import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { toSocioListResponse } from '../types/socio.dto'
import { Button } from './Button'

export function SociosList({ layout = 'grid' }: { layout?: 'grid' | 'list' }) {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    api
      .get('/api/socios')
      .then((res: any[]) => {
        if (!mounted) return
        try {
          setItems(res.map((r) => toSocioListResponse(r)))
        } catch (e) {
          setItems(res)
        }
      })
      .catch((err) => {
        console.error(err)
        if (mounted) setError(err?.message || 'Error fetching socios')
      })
      .finally(() => mounted && setLoading(false))

    return () => {
      mounted = false
    }
  }, [])
  // show loading / error states so the variables are used and TypeScript won't error
  if (loading) return <div className="text-center py-6">Cargando socios...</div>
  if (error) return <div className="text-red-600">{error}</div>

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h3 className="text-2xl font-semibold">Socios</h3>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => window.location.reload()}>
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
              <div className="mt-3 sm:mt-0 text-right">
                <div className="text-sm text-slate-500">Saldo</div>
                <div className="font-semibold text-xl text-slate-800">${s.saldo_cuenta?.toFixed?.(2) ?? s.saldo_cuenta}</div>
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
                Saldo: <span className="font-semibold">${s.saldo_cuenta?.toFixed?.(2) ?? s.saldo_cuenta}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default SociosList
