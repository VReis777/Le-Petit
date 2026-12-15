import { Link, useParams } from 'react-router-dom'
import { orderLink } from '../data/site'
import { useCatalog, categoryLabel, subcategoryLabel } from '../lib/catalog'
import ProductCard from '../components/ProductCard'

/** Página genérica de categoria/subcategoria — categorias vêm do catálogo. */
export default function Categoria() {
  const { category, subcategory } = useParams<{ category: string; subcategory?: string }>()
  const { categories, productsBySubcategory } = useCatalog()

  const cat = categories.find((c) => c.slug === category)
  const catLabel = cat?.label ?? categoryLabel(category ?? '')
  const sub = cat?.subcategories.find((s) => s.slug === subcategory)
  const subLabel = sub?.label ?? (subcategory ? subcategoryLabel(subcategory) : null)

  const items = productsBySubcategory(category ?? '', subcategory)

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
      <nav className="text-sm text-ink/50">
        <Link to="/" className="hover:text-blue">Início</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{catLabel}</span>
        {subLabel && (
          <>
            <span className="mx-2">/</span>
            <span className="text-ink">{subLabel}</span>
          </>
        )}
      </nav>

      <h1 className="mt-4 font-display text-4xl font-bold text-blue-deep">
        {subLabel ?? catLabel}
      </h1>
      <p className="mt-2 text-ink/60">
        {items.length} produto{items.length !== 1 ? 's' : ''} — encomendas sob consulta pela Le Petit.
      </p>

      {cat && cat.subcategories.length > 0 && !subcategory && (
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            to={`/${category}`}
            className="rounded-full bg-blue-deep px-4 py-1.5 text-sm font-semibold text-cream"
          >
            Todos
          </Link>
          {cat.subcategories.map((c) => (
            <Link
              key={c.slug}
              to={`/${category}/${c.slug}`}
              className="rounded-full border border-ink/15 bg-white px-4 py-1.5 text-sm font-medium text-ink/70 hover:border-gold/60 hover:text-blue-deep"
            >
              {c.label}
            </Link>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-dashed border-ink/20 bg-white p-12 text-center">
          <p className="font-display text-2xl font-semibold text-blue-deep">Em breve por aqui!</p>
          <p className="mt-2 text-sm text-ink/60">
            Estamos organizando o cardápio desta categoria.
            Enquanto isso, fale com a gente pelo chat ou Instagram — em breve tem novidade!
          </p>
          <a
            href={orderLink(`Olá! Vim pelo site da Le Petit e quero saber sobre produtos de ${catLabel}`)}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-block rounded-full bg-[#25D366] px-6 py-3 font-bold text-white"
          >
            Falar com a Le Petit
          </a>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
