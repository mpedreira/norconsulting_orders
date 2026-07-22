import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { CatalogoPage } from './modules/catalogo/CatalogoPage'
import { CentrosPage } from './modules/centros/CentrosPage'
import { IncidenciasPage } from './modules/incidencias/IncidenciasPage'
import { PedidoDetallePage } from './modules/pedidos/PedidoDetallePage'
import { PedidosPage } from './modules/pedidos/PedidosPage'
import { VerificacionPreciosPage } from './modules/pedidos/VerificacionPreciosPage'

function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">NORCONSULTING x INDITEX</p>
          <h1>Orders Console</h1>
        </div>
        <p className="subtitle">Consulta operativa y exportacion de pedidos, incidencias, centros y catalogo.</p>
      </header>

      <nav className="main-nav">
        <NavLink to="/pedidos">Pedidos</NavLink>
        <NavLink to="/pedidos/verificacion-precios">Verificar precios</NavLink>
        <NavLink to="/incidencias">Incidencias</NavLink>
        <NavLink to="/centros">Centros</NavLink>
        <NavLink to="/catalogo">Catalogo</NavLink>
      </nav>

      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/pedidos" replace />} />
          <Route path="/pedidos" element={<PedidosPage />} />
          <Route path="/pedidos/verificacion-precios" element={<VerificacionPreciosPage />} />
          <Route path="/pedidos/:id" element={<PedidoDetallePage />} />
          <Route path="/incidencias" element={<IncidenciasPage />} />
          <Route path="/centros" element={<CentrosPage />} />
          <Route path="/catalogo" element={<CatalogoPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
