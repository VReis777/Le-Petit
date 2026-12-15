import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCatalog } from '../lib/catalog'
import { orderLink } from '../data/site'
import ProductCard from '../components/ProductCard'

const DEADLINE = new Date('2026-12-22T23:59:59-03:00')

/** As 5 imagens do cardápio de Natal. */
const GALLERY = [
  { src: '/img/natal-1.jpg', alt: 'Bolo de decoração natalina — 10 fatias, R$130' },
  { src: '/img/natal-2.jpg', alt: 'Mini banoffee e mini tortinha de limão R$6, cake donut R$4, caixas presenteáveis' },
  { src: '/img/natal-3.jpg', alt: 'Chocotones de Natal — a partir de R$70, 5 sabores' },
  { src: '/img/natal-4.jpg', alt: 'Empadão de frango com requeijão — marmita a 15 porções, R$13 a R$120' },
  { src: '/img/natal-5.jpg', alt: 'Bolos e tortas de Natal P, M e G — R$85 a R$160' },
]

const SUBS = [
  { id: 'bolos-tortas', label: 'Bolos & Tortas' },
  { id: 'doces', label: 'Doces & Miniaturas' },
  { id: 'chocolates', label: 'Chocotones' },
  { id: 'salgados', label: 'Salgados & Marmitas' },
]

export default function Natal() {
  const { subcategory } = useParams<{ subcategory?: string }>()
  const [lightbox, setLightbox] = useState<number | null>(null)
  const { categories, productsByCategory, productsBySubcategory } = useCatalog()

  const natalCat = categories.find((c) => c.slug === 'natal')
  // sub-abas do Natal: as que existem no catálogo, na ordem conhecida
  const subs = (natalCat?.subcategories ?? [])
    .map((s) => ({ id: s.slug, label: s.label }))
    .sort((a, b) => {
      const ia = SUBS.findIndex((x) => x.id === a.id)
      const ib = SUBS.findIndex((x) => x.id === b.id)
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib)
    })

  const active = subs.find((s) => s.id === subcategory)
  const items = subcategory ? productsBySubcategory('natal', subcategory) : productsByCategory('natal')

  const days = Math.max(
    0,
    Math.ceil((DEADLINE.getTime() - Date.now()) / 86400000),
  )

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-blue-deep text-cream">
        <img
          src="/img/logo-dourado.png"
          alt=""
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[55%] w-auto -translate-x-1/2 -translate-y-1/2 object-contain opacity-[0.05]"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-14 text-center">
          <img src="/img/logo-dourado.png" alt="Le Petit" className="mx-auto h-20 w-20 rounded-2xl bg-white object-contain p-2 shadow-lg" />
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            Le Petit · Petrópolis/RJ
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold md:text-6xl">
            Especial de <span className="text-gold">Natal 2026</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-cream/80">
            Encomendas até <strong className="text-gold">22/12</strong> (empadão e marmitas até{' '}
            <strong className="text-gold">21/12</strong>) · sinal de 50% · retirada em{' '}
            <strong className="text-gold">24/12 a partir das 15h</strong> — Estrada da Saudade.
          </p>
          <p className="mt-3 inline-block rounded-full bg-gold/15 px-4 py-1.5 text-sm font-bold text-gold">
            ⏳ Faltam {days} {days === 1 ? 'dia' : 'dias'} para fechar as encomendas
          </p>
        </div>
      </section>

      {/* Galeria — as 5 imagens do cardápio */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="mb-2 text-center font-display text-3xl font-bold text-blue-deep">
          Cardápio de Natal
        </h2>
        <p className="mb-8 text-center text-sm text-ink/60">
          Toque em uma imagem para ampliar. Todos os valores e regras estão nos detalhes de cada produto.
        </p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {GALLERY.map((g, i) => (
            <button
              key={g.src}
              onClick={() => setLightbox(i)}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-cream-dark shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <img
                src={g.src}
                alt={g.alt}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-blue-deep/80 text-xs font-bold text-gold">
                {i + 1}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Filtros */}
      <section className="mx-auto max-w-6xl px-4 pb-8">
        <div className="flex flex-wrap justify-center gap-2">
          <Link
            to="/natal"
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
              !active ? 'bg-blue-deep text-cream' : 'border border-ink/15 bg-white text-ink/70 hover:border-gold/60'
            }`}
          >
            Todos
          </Link>
          {subs.map((s) => (
            <Link
              key={s.id}
              to={`/natal/${s.id}`}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                active?.id === s.id
                  ? 'bg-blue-deep text-cream'
                  : 'border border-ink/15 bg-white text-ink/70 hover:border-gold/60'
              }`}
            >
              {s.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Produtos */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        {items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-ink/20 bg-white p-12 text-center">
            <p className="font-display text-2xl font-semibold text-blue-deep">Em breve por aqui!</p>
            <p className="mt-2 text-sm text-ink/60">
              Estamos cadastrando os produtos desta categoria.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Regras */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-3xl border border-gold/40 bg-gold-soft/40 p-8">
          <h2 className="font-display text-2xl font-bold text-blue-deep">Regras das encomendas de Natal</h2>
          <ul className="mt-4 grid gap-3 text-sm text-ink/80 sm:grid-cols-2">
            <li>• Encomendas até <strong>22/12</strong> — empadão/marmitas até <strong>21/12</strong></li>
            <li>• Sinal de <strong>50%</strong> para garantir o pedido; restante no ato da entrega</li>
            <li>• Retirada em <strong>24/12, a partir das 15h</strong></li>
            <li>• Local: <strong>Estrada da Saudade, Petrópolis/RJ</strong></li>
          </ul>
          <a
            href={orderLink('Olá! Vim pelo site da Le Petit e quero fazer uma encomenda de Natal.')}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-block rounded-full bg-[#25D366] px-8 py-3 font-bold text-white transition hover:opacity-90"
          >
            Encomendar pelo WhatsApp
          </a>
        </div>
      </section>

      {/* Lightbox */}
      {lightbox !== null && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/80 p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-2xl text-cream hover:bg-white/20"
            aria-label="Fechar"
          >
            ✕
          </button>
          <button
            className="absolute left-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-2xl text-cream hover:bg-white/20"
            onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + GALLERY.length - 1) % GALLERY.length) }}
            aria-label="Anterior"
          >
            ‹
          </button>
          <img
            src={GALLERY[lightbox].src}
            alt={GALLERY[lightbox].alt}
            className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="absolute right-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-2xl text-cream hover:bg-white/20"
            onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + 1) % GALLERY.length) }}
            aria-label="Próxima"
          >
            ›
          </button>
          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-ink/60 px-4 py-1.5 text-xs text-cream">
            {lightbox + 1} / {GALLERY.length} — {GALLERY[lightbox].alt}
          </p>
        </div>
      )}
    </div>
  )
}

