import { Link } from 'react-router-dom'
import { formatBRL, isOrderExpired, orderDeadlineOf, type Product } from '../data/products'
import { orderLink } from '../data/site'
import { useCart } from '../store/CartContext'

export default function ProductCard({ product }: { product: Product }) {
  const { add } = useCart()
  const quoteOnly = product.priceFrom === 0
  const expired = isOrderExpired(product)
  const deadline = orderDeadlineOf(product)
  const outOfStock = product.stock != null && product.stock <= 0
  const lowStock = product.stock != null && product.stock > 0 && product.stock <= 5

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <Link
        to={`/produto/${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-gradient-to-br from-blue-soft to-cream-dark"
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <span className="font-display text-6xl font-bold text-blue/15">
              {product.name.charAt(0)}
            </span>
          </div>
        )}
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-blue-deep">
            {product.badge}
          </span>
        )}
        {expired && (
          <span className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
            Fora do prazo
          </span>
        )}
        {outOfStock && (
          <span className="absolute right-3 top-3 rounded-full bg-ink/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
            Esgotado
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-lg font-semibold leading-snug">{product.name}</h3>
        <p className="mt-1 line-clamp-2 flex-1 text-sm text-ink/60">{product.description}</p>
        {product.stock != null && product.stock > 0 && (
          <p className={`mt-1 text-xs font-semibold ${lowStock ? 'text-red-600' : 'text-ink/50'}`}>
            {lowStock ? `Últimas ${product.stock} unidades` : `Estoque: ${product.stock}`}
          </p>
        )}
        <div className="mt-4 flex items-center justify-between gap-2">
          <p className="text-lg font-bold text-blue-deep">
            {quoteOnly ? 'Sob cotação' : `a partir de ${formatBRL(product.priceFrom)}`}
          </p>
          {expired && !quoteOnly ? (
            <span className="rounded-full bg-ink/15 px-4 py-2 text-sm font-semibold text-ink/50">
              Encomendas encerradas{deadline ? ` (${deadline.split('-').reverse().join('/')})` : ''}
            </span>
          ) : outOfStock ? (
            <span className="rounded-full bg-ink/15 px-4 py-2 text-sm font-semibold text-ink/50">
              Esgotado
            </span>
          ) : quoteOnly ? (
            <a
              href={orderLink(`Olá! Vim pelo site da Le Petit e quero encomendar: ${product.name}`)}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-gold px-4 py-2 text-sm font-bold text-blue-deep transition hover:bg-gold-deep hover:text-cream"
            >
              Encomendar
            </a>
          ) : (
            <button
              onClick={() => add(product)}
              className="rounded-full bg-blue-deep px-4 py-2 text-sm font-semibold text-cream transition hover:bg-blue"
            >
              Adicionar
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
