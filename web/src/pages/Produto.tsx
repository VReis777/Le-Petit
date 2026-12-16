import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatBRL, isOrderExpired, orderDeadlineOf } from '../data/products'
import { useCatalog, slugify } from '../lib/catalog'
import { orderLink } from '../data/site'
import { useCart } from '../store/CartContext'

const RECENT_KEY = 'lepetit_recent'

function pushRecent(id: string) {
  try {
    const list: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
    const next = [id, ...list.filter((x) => x !== id)].slice(0, 8)
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch { /* ignore */ }
}

export default function Produto() {
  const { id } = useParams()
  const { getProduct, loading } = useCatalog()
  const product = getProduct(id ?? '')
  const { add } = useCart()
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')
  const [photo, setPhoto] = useState(0)

  useEffect(() => {
    if (product) pushRecent(product.id)
  }, [product])

  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">
          {loading ? 'Carregando...' : 'Produto não encontrado'}
        </h1>
        {!loading && (
          <Link to="/" className="mt-4 inline-block text-blue underline">
            Ver cardápio
          </Link>
        )}
      </div>
    )
  }

  const quoteOnly = product.priceFrom === 0
  const expired = isOrderExpired(product)
  const deadline = orderDeadlineOf(product)
  const outOfStock = product.stock != null && product.stock <= 0

  const photos = [product.image, ...(product.images ?? '').split(',')]
    .map((s) => s?.trim())
    .filter((s): s is string => Boolean(s))
  const currentPhoto = photos[Math.min(photo, photos.length - 1)]

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
      <Link to={`/${slugify(product.category)}`} className="text-sm text-ink/50 hover:text-blue">
        ← Voltar à categoria
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-gradient-to-br from-blue-soft to-cream-dark">
            {currentPhoto ? (
              <img src={currentPhoto} alt={product.name} className="h-full w-full object-cover" />
            ) : (
            <div className="absolute inset-0 grid place-items-center">
              <span className="font-display text-[10rem] font-bold leading-none text-blue/10">
                {product.name.charAt(0)}
              </span>
            </div>
          )}
          {product.badge && (
            <span className="absolute left-4 top-4 rounded-full bg-gold px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-blue-deep">
              {product.badge}
            </span>
          )}
          </div>
          {photos.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {photos.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setPhoto(i)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    i === Math.min(photo, photos.length - 1) ? 'border-gold' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt={`${product.name} ${i + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="font-display text-4xl font-bold text-blue-deep">{product.name}</h1>
          <p className="mt-4 text-ink/70">{product.description}</p>

          <div className="mt-6 rounded-2xl border border-gold/40 bg-gold-soft/40 p-5">
            <p className="text-sm font-semibold uppercase tracking-wide text-gold-deep">Como encomendar</p>
            <p className="mt-1 text-sm text-ink/70">
              Adicione ao carrinho e finalize pelo WhatsApp. Encomendas de Natal exigem
              sinal de 50% e retirada em 24/12, a partir das 15h, na Estrada da Saudade.
            </p>
          </div>

          <div className="mt-8">
            <p className="text-3xl font-bold text-blue-deep">
              {quoteOnly ? 'Sob cotação' : `a partir de ${formatBRL(product.priceFrom)}`}
              {!quoteOnly && <span className="ml-2 text-sm font-normal text-ink/50">/ {product.unit}</span>}
            </p>
          </div>

          {expired && (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
              <p className="font-bold text-red-700">Encomendas encerradas</p>
              <p className="mt-1 text-sm text-red-600">
                O prazo para encomendar este produto era {deadline?.split('-').reverse().join('/')}.{' '}
                Para outras encomendas, fale com a Flávia no WhatsApp.
              </p>
            </div>
          )}

          {outOfStock && !quoteOnly && (
            <div className="mt-6 rounded-2xl border border-ink/20 bg-cream-dark p-5 text-center">
              <p className="font-bold text-ink/70">Produto esgotado no momento</p>
              <p className="mt-1 text-sm text-ink/50">Fale com a Flávia no WhatsApp para encomendas especiais.</p>
            </div>
          )}

          {!quoteOnly && !expired && !outOfStock && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold">Quantidade</span>
                <div className="flex items-center rounded-full border border-ink/15">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-2 text-lg">−</button>
                  <span className="w-10 text-center font-semibold">{qty}</span>
                  <button onClick={() => setQty(qty + 1)} className="px-4 py-2 text-lg">+</button>
                </div>
              </div>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Observações? Ex: sabor do bolo/torta, quantidade de recheio..."
                rows={3}
                className="w-full rounded-xl border border-ink/15 bg-white p-3 text-sm outline-none focus:border-blue"
              />
              <button
                onClick={() => add(product, qty, note || undefined)}
                className="w-full rounded-full bg-blue-deep py-4 font-bold text-cream transition hover:bg-blue"
              >
                Adicionar ao carrinho — {formatBRL(product.priceFrom * qty)}
              </button>
            </div>
          )}

          {quoteOnly && (
            <a
              href={orderLink(`Olá! Vim pelo site da Le Petit e quero encomendar: ${product.name}`)}
              target="_blank"
              rel="noreferrer"
              className="mt-8 block rounded-full bg-gold py-4 text-center font-bold text-blue-deep transition hover:bg-gold-soft"
            >
              Encomendar pelo WhatsApp →
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
