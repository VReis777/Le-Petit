import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CartProvider } from './store/CartContext'
import { AuthProvider } from './store/AuthContext'
import { CatalogProvider } from './lib/catalog'
import Layout from './components/Layout'
import Home from './pages/Home'
import Natal from './pages/Natal'
import Categoria from './pages/Categoria'
import Produto from './pages/Produto'
import Checkout from './pages/Checkout'
import ComoEncomendar from './pages/ComoEncomendar'
import Pedidos from './pages/Pedidos'
import Login from './pages/Login'
import TrocarSenha from './pages/TrocarSenha'
import Admin from './pages/Admin'
import AdminCatalog from './pages/AdminCatalog'

function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-display text-5xl font-bold text-blue-deep">404</h1>
      <p className="mt-3 text-ink/60">Página não encontrada.</p>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <CatalogProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/natal" element={<Natal />} />
              <Route path="/natal/:subcategory" element={<Natal />} />
              <Route path="/:category/:subcategory" element={<Categoria />} />
              <Route path="/:category" element={<Categoria />} />
              <Route path="/produto/:id" element={<Produto />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/como-encomendar" element={<ComoEncomendar />} />
              <Route path="/pedidos" element={<Pedidos />} />
              <Route path="/login" element={<Login />} />
              <Route path="/trocar-senha" element={<TrocarSenha />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/admin/catalogo" element={<AdminCatalog />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
          </CatalogProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
