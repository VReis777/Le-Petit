import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { type Product } from '../data/products'
import { store, orderLink } from '../data/site'
import { useCatalog } from '../lib/catalog'
import ProductCard from '../components/ProductCard'

const DEADLINE = new Date('2026-12-22T23:59:59-03:00')

const steps = [
  { n: '1', title: 'Monte seu pedido', text: 'Escolha os doces e salgados de Natal e adicione ao carrinho.' },
  { n: '2', title: 'Envie pelo WhatsApp', text: 'Finalizamos o pedido direto com a Flávia — sem cadastro, sem complicação.' },
  { n: '3', title: 'Pague o sinal (50%)', text: 'O sinal garante sua encomenda. O restante é pago na retirada.' },
  { n: '4', title: 'Retire em 24/12', text: 'A partir das 15h, na Estrada da Saudade, Petrópolis.' },
]

const categoryImages: Record<string, string> = {
  '/natal/bolos-tortas': '/img/natal-1.jpg',
  '/natal/doces': '/img/natal-2.jpg',
  '/natal/chocolates': '/img/natal-3.jpg',
  '/natal/salgados': '/img/natal-4.jpg',
  '/doces': '/img/natal-2.jpg',
  '/salgados': '/img/natal-4.jpg',
}

function DeadlineBanner() {
  const [days, setDays] = useState<number | null>(null)
  useEffect(() => {
    const diff = Math.ceil((DEADLINE.getTime() - Date.now()) / 86400000)
    setDays(Math.max(0, diff))
  }, [])
  if (days === null) return null
  return (
    <div className="border-b border-gold/30 bg-gold-soft/50">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-3 text-center text-sm font-medium text-ink">
        <span className="font-bold text-blue-deep">
          ⏳ Encomendas de Natal até 22/12 — faltam {days} {days === 1 ? 'dia' : 'dias'}!
        </span>
        <span>Salgados (empadão): até 21/12</span>
        <span>Retirada: 24/12, a partir das 15h — Estrada da Saudade</span>
      </div>
    </div>
  )
}

function RecentRail() {
  const { getProduct } = useCatalog()
  const [recent, setRecent] = useState<Product[]>([])
  useEffect(() => {
    try {
      const ids: string[] = JSON.parse(localStorage.getItem('lepetit_recent') ?? '[]')
      setRecent(ids.map(getProduct).filter((p): p is Product => !!p))
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (recent.length === 0) return null
  return (
    <section className="mx-auto max-w-6xl px-4 pb-4">
      <h2 className="mb-6 font-display text-2xl font-bold text-blue-deep">Vistos recentemente</h2>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {recent.map((p) => (
          <div key={p.id} className="w-56 shrink-0">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  const { products, categories } = useCatalog()
  const featured = products.filter((p) => p.category === 'natal').slice(0, 8)
  const cats = categories.map((c) => ({
    label: c.label,
    to: c.slug === 'natal' ? '/natal' : `/${c.slug}`,
  }))

  return (
    <div>
      <DeadlineBanner />

      {/* Hero */}
      <section className="relative overflow-hidden bg-blue-deep text-cream">
        <img
          src="/img/natal-1.jpg"
          alt="Bolo de decoração natalina da Le Petit"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-deep via-blue-deep/85 to-blue-deep/50" />
        <img
          src="/img/logo-dourado.png"
          alt=""
          aria-hidden
          className="pointer-events-none absolute -right-10 top-1/2 h-[55%] w-auto -translate-y-1/2 rotate-6 object-contain opacity-[0.06]"
        />
        <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-24 md:py-32">
          <div className="flex items-center gap-4">
            <img src="/img/logo-dourado.png" alt="Le Petit" className="h-16 w-16 rounded-2xl bg-white object-contain p-1.5 shadow-lg" />
            <p className="inline-block rounded-full border border-gold/40 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-gold">
              {store.tagline} · {store.city}
            </p>
          </div>
          <h1 className="mt-6 max-w-2xl font-display text-5xl font-bold leading-[1.05] md:text-7xl">
            Um Natal
            <br />
            <span className="text-gold">pequeno</span>,
            <br />
            cheio de sabor.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-cream/80">
            Bolos decorados, doces finos, chocotones e o famoso empadão de frango —
            encomende para a sua ceia e retire em 24/12.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/natal" className="rounded-full bg-gold px-8 py-4 font-bold text-blue-deep transition hover:bg-gold-soft">
              Ver cardápio de Natal
            </Link>
            <a
              href={orderLink('Olá! Vim pelo site da Le Petit e quero fazer uma encomenda de Natal.')}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-cream/40 px-8 py-4 font-semibold text-cream transition hover:border-gold hover:text-gold"
            >
              Encomendar agora
            </a>
          </div>
        </div>
      </section>

      {/* Categorias */}
      <section id="categorias" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="mb-2 font-display text-3xl font-bold text-blue-deep">O que você procura?</h2>
        <p className="mb-8 text-ink/60">Do café da tarde à ceia de Natal — tudo artesanal.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cats.map((c) => (
            <Link
              key={c.to}
              to={c.to}
              className="group relative overflow-hidden rounded-2xl text-cream shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <img
                src={categoryImages[c.to] ?? '/img/natal-1.jpg'}
                alt={c.label}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-deep/90 via-blue-deep/30 to-transparent" />
              <div className="relative p-5 pt-24">
                <h3 className="font-display text-xl font-semibold">{c.label}</h3>
                <span className="mt-1 inline-block text-sm font-semibold text-gold">Ver produtos →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Como funciona */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="mb-10 text-center font-display text-3xl font-bold text-blue-deep">
            Como funciona a encomenda
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="rounded-2xl bg-cream p-6 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gold font-display text-xl font-bold text-blue-deep">
                  {s.n}
                </span>
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-ink/60">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Destaques de Natal */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold text-blue-deep">Especial de Natal</h2>
            <p className="text-ink/60">Os queridinhos para a sua ceia — enquanto durarem as encomendas.</p>
          </div>
          <Link to="/natal" className="hidden text-sm font-semibold text-blue hover:underline sm:block">
            Ver tudo →
          </Link>
        </div>
        <RecentRail />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  )
}
