import { useState } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import LoginPage from './pages/Login'
import SociosList from './components/SociosListClean'
import SocioForm from './components/SocioForm'
import TransaccionForm from './components/TransaccionForm'
/* removed useState (not needed after profile removal) */
function Tabs() {
  const [active, setActive] = useState<number>(1)
  const [sociosKey, setSociosKey] = useState<number>(0)

  function onCreatedSocio() {
    // switch to Socios tab and refresh list by bumping key
    setActive(1)
    setSociosKey((k) => k + 1)
  }

  return (
    <div>
  <nav className="flex justify-center gap-x-2" aria-label="Tabs" role="tablist">
        <button type="button" role="tab" aria-selected={active === 1} aria-controls="tab-socios" onClick={() => setActive(1)} className={active === 1 ? 'px-4 py-2 rounded bg-indigo-600 text-white' : 'px-4 py-2 text-slate-700'}>
          Socios
        </button>
        <button type="button" role="tab" aria-selected={active === 2} aria-controls="tab-crear" onClick={() => setActive(2)} className={active === 2 ? 'px-4 py-2 rounded bg-indigo-600 text-white' : 'px-4 py-2 text-slate-700'}>
          Crear socio
        </button>
        <button type="button" role="tab" aria-selected={active === 3} aria-controls="tab-depositos" onClick={() => setActive(3)} className={active === 3 ? 'px-4 py-2 rounded bg-indigo-600 text-white' : 'px-4 py-2 text-slate-700'}>
          Depósitos
        </button>
      </nav>

      <div className="mt-3">
        <div id="tab-socios" role="tabpanel" aria-labelledby="tab-socios" hidden={active !== 1}>
          <SociosList key={sociosKey} layout="list" />
        </div>
        <div id="tab-crear" role="tabpanel" aria-labelledby="tab-crear" className={active === 2 ? '' : 'hidden'}>
          <div className="max-w-xl">
            <SocioForm onCreated={onCreatedSocio} />
          </div>
        </div>
        <div id="tab-depositos" role="tabpanel" aria-labelledby="tab-depositos" className={active === 3 ? '' : 'hidden'}>
          <div className="max-w-xl">
            <TransaccionForm />
          </div>
        </div>
      </div>
    </div>
  )
}
function AppInner() {
  const { user, logout } = useAuth()
  
  if (!user) return <LoginPage />
  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">{user.username?.charAt(0).toUpperCase() ?? 'U'}</div>
          <div>
            <div className="text-lg font-bold">Panel</div>
            <div className="text-sm text-slate-500">Bienvenido, {user.username}</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="text-sm text-red-600" onClick={logout}>Salir</button>
        </div>
      </header>

      <main className="space-y-6">
        {/* Tabs: Socios | Crear socio | Depositos */}
        <Tabs />
      </main>
      {/* Profile modal removed per request */}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  )
}
