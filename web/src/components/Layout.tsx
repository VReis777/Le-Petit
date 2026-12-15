import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { store } from '../data/site'
import { useCatalog, type CatalogCategory } from '../lib/catalog'
import { useAuth } from '../store/AuthContext'
import { useCart } from '../store/CartContext'
import CartDrawer from './CartDrawer'
import ChatWidget from './ChatWidget'
import Footer from './Footer'

interface MenuEntry {
  label: string
  to: string
  children?: { label: string; to: string }[]
}

/** Menu lateral dinâmico: categorias vêm do catálogo (admin gerencia). */
function buildMenu(categories: CatalogCategory[]): MenuEntry[] {
  const catEntries: MenuEntry[] = categories.map((c) => ({
    label: c.label,
    to: c.slug === 'natal' ? '/natal' : `/${c.slug}`,
    children:
      c.subcategories.length > 0
        ? c.subcategories.map((s) => ({
            label: s.label,
            to: c.slug === 'natal' ? `/natal/${s.slug}` : `/${c.slug}/${s.slug}`,
          }))
        : undefined,
  }))
  return [
    { label: 'Início', to: '/' },
    ...catEntries,
    { label: 'Como encomendar', to: '/como-encomendar' },
    { label: 'Meus pedidos', to: '/pedidos' },
  ]
}

function SidebarLink({ to, label, children }: { to: string; label: string; children?: { label: string; to: string }[] }) {
  const [open, setOpen] = useState(false)

  return (
    <div>
      <div className="flex items-center">
        <NavLink
          to={to}
          className={({ isActive }) =>
            `flex-1 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive ? 'bg-gold/15 text-gold' : 'text-cream/80 hover:bg-white/5 hover:text-cream'
            }`
          }
        >
          {label}
        </NavLink>
        {children && (
          <button
            onClick={() => setOpen((v) => !v)}
            className="px-2 py-2 text-cream/50 hover:text-gold"
            aria-label={open ? 'Recolher' : 'Expandir'}
          >
            <svg className={`h-4 w-4 transition-transform ${open ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
      {children && open && (
        <div className="ml-4 mt-1 space-y-1 border-l border-white/10 pl-3">
          {children.map((c) => (
            <NavLink
              key={c.to}
              to={c.to}
              className={({ isActive: a }) =>
                `block rounded-md px-3 py-1.5 text-[13px] transition ${
                  a ? 'text-gold' : 'text-cream/60 hover:text-cream'
                }`
              }
            >
              {c.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}

function Sidebar({ open, onClose, menu }: { open: boolean; onClose: () => void; menu: MenuEntry[] }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-ink/60" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-blue-deep text-cream transition-transform ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="border-b border-white/10 px-5 py-5">
          <Link to="/" className="flex items-center gap-3" onClick={onClose}>
            <img src="/img/logo-dourado.png" alt="Le Petit" className="h-12 w-12 rounded-xl bg-white object-contain p-1" />
            <div>
              <p className="font-display text-xl font-bold leading-none">Le Petit</p>
              <p className="mt-1 text-[11px] text-cream/50">{store.tagline}</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {menu.map((m) => (
            <SidebarLink key={m.to} to={m.to} label={m.label} children={m.children} />
          ))}
        </nav>

        <div className="border-t border-white/10 px-5 py-4 text-xs text-cream/50">
          <p>{store.city}</p>
          <a
            href={store.instagram}
            target="_blank"
            rel="noreferrer"
            className="mt-1 block text-gold hover:underline"
          >
            @lepetit1510
          </a>
          <a href={`mailto:${store.email}`} className="mt-1 block text-cream/60 hover:text-gold">
            {store.email}
          </a>
        </div>
      </aside>
    </>
  )
}

function Topbar({ onMenu }: { onMenu: () => void }) {
  const { user, logout } = useAuth()
  const { count, setOpen } = useCart()

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-ink/10 bg-cream/90 px-4 backdrop-blur lg:px-8">
      <div className="flex items-center gap-3">
        <button onClick={onMenu} className="rounded-lg p-2 hover:bg-ink/5" aria-label="Menu">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-blue-deep">
          <img src="/img/logo-dourado.png" alt="Le Petit" className="h-8 w-8 rounded-lg bg-white object-contain p-0.5" />
          Le Petit
        </Link>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setOpen(true)}
          className="relative rounded-full border border-ink/15 px-4 py-1.5 text-sm font-semibold hover:border-gold/60"
        >
          🛒 Carrinho
          {count > 0 && (
            <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-gold text-[11px] font-bold text-blue-deep">
              {count}
            </span>
          )}
        </button>

        {user ? (
          <div className="group relative">
            <button className="rounded-full bg-blue-deep px-4 py-1.5 text-sm font-semibold text-cream">
              {user.role === 'ADMIN' ? '⚙ Painel' : 'Olá!'}
            </button>
            <div className="invisible absolute right-0 top-full w-44 rounded-xl border border-ink/10 bg-white py-1 shadow-lg group-hover:visible">
              {user.role === 'ADMIN' && (
                <>
                  <Link to="/admin" className="block px-4 py-2 text-sm hover:bg-cream">Painel admin</Link>
                  <Link to="/pedidos" className="block px-4 py-2 text-sm hover:bg-cream">Pedidos</Link>
                  <Link to="/admin/catalogo" className="block px-4 py-2 text-sm hover:bg-cream">Catálogo</Link>
                </>
              )}
              <Link to="/pedidos" className="block px-4 py-2 text-sm hover:bg-cream">Meus pedidos</Link>
              <button onClick={logout} className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-cream">
                Sair
              </button>
            </div>
          </div>
        ) : (
          <Link
            to="/login"
            className="rounded-full bg-gold px-4 py-1.5 text-sm font-bold text-blue-deep transition hover:bg-gold-soft"
          >
            Entrar
          </Link>
        )}
      </div>
    </header>
  )
}

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const { categories } = useCatalog()
  const menu = buildMenu(categories)

  // registra visita por página (1x/dia por IP no backend)
  useEffect(() => {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: location.pathname }),
    }).catch(() => {})
  }, [location.pathname])

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} menu={menu} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
      <CartDrawer />
      <ChatWidget />
    </div>
  )
}
