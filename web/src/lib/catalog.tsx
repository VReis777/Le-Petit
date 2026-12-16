import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { products as staticProducts, isOrderExpired, type Product } from '../data/products'
import { useCart } from '../store/CartContext'
import { api } from './api'

export interface CatalogCategory {
  slug: string
  label: string
  products: Product[]
  subcategories: { slug: string; label: string }[]
}

const CATEGORY_LABELS: Record<string, string> = {
  natal: 'Especial de Natal',
  doces: 'Doces',
  salgados: 'Salgados',
}
const SUB_LABELS: Record<string, string> = {
  'bolos-tortas': 'Bolos & Tortas',
  doces: 'Doces & Miniaturas',
  chocolates: 'Chocotones',
  salgados: 'Salgados & Marmitas',
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function categoryLabel(cat: string): string {
  return CATEGORY_LABELS[cat] ?? cat.charAt(0).toUpperCase() + cat.slice(1)
}

export function subcategoryLabel(sub: string): string {
  return SUB_LABELS[sub] ?? sub.charAt(0).toUpperCase() + sub.slice(1)
}

interface CatalogCtx {
  /** Produtos visíveis: ativos e (não expirados OU já no carrinho). */
  products: Product[]
  /** Todos os produtos ativos, incluindo expirados. */
  allActive: Product[]
  loading: boolean
  categories: CatalogCategory[]
  getProduct: (id: string) => Product | undefined
  productsByCategory: (cat: string) => Product[]
  productsBySubcategory: (cat: string, sub?: string) => Product[]
}

const Ctx = createContext<CatalogCtx | null>(null)

function toProduct(p: Record<string, unknown>): Product {
  return {
    id: String(p.id),
    name: String(p.name ?? ''),
    description: String(p.description ?? ''),
    category: String(p.category ?? ''),
    subcategory: p.subcategory ? String(p.subcategory) : undefined,
    priceFrom: Number(p.priceFrom ?? 0),
    unit: String(p.unit ?? ''),
    image: p.image ? String(p.image) : undefined,
    images: p.images ? String(p.images) : undefined,
    badge: p.badge ? String(p.badge) : undefined,
    quoteOnly: Boolean(p.quoteOnly),
    orderDeadline: p.orderDeadline ? String(p.orderDeadline) : undefined,
    stock: p.stock == null ? null : Number(p.stock),
    active: p.active !== false,
  }
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { items } = useCart()
  const [apiProducts, setApiProducts] = useState<Product[] | null>(null)

  useEffect(() => {
    api<Record<string, unknown>[]>('/api/products')
      .then((list) => setApiProducts(list.map(toProduct)))
      .catch(() => setApiProducts(null))
  }, [])

  // fallback: catálogo estático enquanto a API não responde
  const base = apiProducts ?? staticProducts

  const cartIds = useMemo(() => new Set(items.map((i) => i.product.id)), [items])

  const visible = useMemo(
    () =>
      base.filter((p) => {
        if (p.active === false) return false
        // produto com prazo vencido só aparece para quem já tem no carrinho
        if (isOrderExpired(p) && !cartIds.has(p.id)) return false
        return true
      }),
    [base, cartIds],
  )

  const categories = useMemo<CatalogCategory[]>(() => {
    const map = new Map<string, Product[]>()
    visible.forEach((p) => {
      const slug = slugify(p.category)
      map.set(slug, [...(map.get(slug) ?? []), p])
    })
    return [...map.entries()]
      .map(([slug, prods]) => {
        const subs = [...new Set(prods.map((p) => p.subcategory).filter(Boolean) as string[])]
        return {
          slug,
          label: categoryLabel(slug),
          products: prods,
          subcategories: subs.map((s) => ({ slug: s, label: subcategoryLabel(s) })),
        }
      })
      .sort((a, b) => (a.slug === 'natal' ? -1 : b.slug === 'natal' ? 1 : a.label.localeCompare(b.label, 'pt-BR')))
  }, [visible])

  const value = useMemo<CatalogCtx>(() => {
    const getProduct = (id: string) => base.find((p) => p.id === id)
    const productsByCategory = (cat: string) =>
      visible.filter((p) => slugify(p.category) === cat || p.category === cat)
    const productsBySubcategory = (cat: string, sub?: string) => {
      const byCat = productsByCategory(cat)
      return sub ? byCat.filter((p) => p.subcategory === sub) : byCat
    }
    return {
      products: visible,
      allActive: base.filter((p) => p.active !== false),
      loading: apiProducts === null,
      categories,
      getProduct,
      productsByCategory,
      productsBySubcategory,
    }
  }, [base, visible, categories, apiProducts])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCatalog() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider')
  return ctx
}
