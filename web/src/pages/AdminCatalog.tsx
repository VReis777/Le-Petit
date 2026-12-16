import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../store/AuthContext'
import { formatBRL, type Product } from '../data/products'
import { categoryLabel, slugify } from '../lib/catalog'

interface ProductForm {
  id?: string
  name: string
  description: string
  category: string
  subcategory: string
  priceFrom: string
  unit: string
  image: string
  images: string
  badge: string
  orderDeadline: string
  stock: string
  active: boolean
  quoteOnly: boolean
}

const EMPTY: ProductForm = {
  name: '', description: '', category: '', subcategory: '', priceFrom: '',
  unit: '', image: '', images: '', badge: '', orderDeadline: '', stock: '',
  active: true, quoteOnly: false,
}

function toForm(p: Product): ProductForm {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    category: p.category,
    subcategory: p.subcategory ?? '',
    priceFrom: String(p.priceFrom),
    unit: p.unit,
    image: p.image ?? '',
    images: p.images ?? '',
    badge: p.badge ?? '',
    orderDeadline: p.orderDeadline ?? '',
    stock: p.stock == null ? '' : String(p.stock),
    active: p.active !== false,
    quoteOnly: Boolean(p.quoteOnly),
  }
}

export default function AdminCatalog() {
  const { user } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [form, setForm] = useState<ProductForm | null>(null)
  const [msg, setMsg] = useState('')
  const [editing, setEditing] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const [extraCats, setExtraCats] = useState<{ slug: string; label: string }[]>([])
  const [showNewCat, setShowNewCat] = useState(false)
  const [newCat, setNewCat] = useState('')

  const load = () => {
    api<Record<string, unknown>[]>('/api/admin/products')
      .then((list) =>
        setProducts(
          list.map((p) => ({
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
          })),
        ),
      )
      .catch((e) => setMsg(e.message))
  }

  useEffect(load, [])

  const categories = useMemo(() => {
    const map = new Map<string, { label: string; items: Product[] }>()
    products.forEach((p) => {
      const slug = slugify(p.category)
      const entry = map.get(slug) ?? { label: p.category, items: [] }
      entry.items.push(p)
      map.set(slug, entry)
    })
    extraCats.forEach((c) => {
      if (!map.has(c.slug)) map.set(c.slug, { label: c.label, items: [] })
    })
    return [...map.entries()].sort((a, b) => categoryLabel(a[0]).localeCompare(categoryLabel(b[0])))
  }, [products, extraCats])

  const selectedEntry = categories.find(([slug]) => slug === selected)

  const createCategory = () => {
    const name = newCat.trim()
    if (!name) return
    const slug = slugify(name)
    setExtraCats((prev) => (prev.some((c) => c.slug === slug) ? prev : [...prev, { slug, label: name }]))
    setSelected(slug)
    setNewCat('')
    setShowNewCat(false)
    setMsg(`Categoria "${name}" criada — agora cadastre os produtos dela.`)
  }

  const startNew = () => {
    if (!selectedEntry) return
    setForm({ ...EMPTY, category: selectedEntry[1].label })
    setEditing(false)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form) return
    setMsg('')
    const payload = {
      name: form.name,
      description: form.description,
      category: slugify(form.category),
      subcategory: form.subcategory ? slugify(form.subcategory) : null,
      priceFrom: Number(form.priceFrom) || 0,
      unit: form.unit,
      image: form.image || null,
      images: form.images || null,
      badge: form.badge || null,
      quoteOnly: form.quoteOnly,
      orderDeadline: form.orderDeadline || null,
      stock: form.stock === '' ? null : Number(form.stock),
      active: form.active,
    }
    try {
      if (editing && form.id) {
        await api(`/api/admin/products/${form.id}`, { method: 'PUT', body: JSON.stringify(payload) })
      } else {
        await api('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) })
      }
      setForm(null)
      setEditing(false)
      setMsg('Produto salvo! O site atualiza em instantes.')
      load()
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Erro ao salvar')
    }
  }

  const toggleActive = async (p: Product) => {
    await api(`/api/admin/products/${p.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...toForm(p), category: slugify(p.category), subcategory: p.subcategory ?? null, active: !p.active }),
    })
    load()
  }

  const remove = async (p: Product) => {
    if (!window.confirm(`Excluir "${p.name}" permanentemente?`)) return
    await api(`/api/admin/products/${p.id}`, { method: 'DELETE' })
    load()
  }

  if (user?.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-blue-deep">Acesso restrito</h1>
        <Link to="/" className="mt-4 inline-block text-blue underline">Voltar à loja</Link>
      </div>
    )
  }

  const field = 'w-full rounded-xl border border-ink/15 bg-cream px-3 py-2 text-sm'

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div>
        <h1 className="font-display text-3xl font-bold text-blue-deep">Catálogo</h1>
        <p className="text-sm text-ink/60">
          Escolha a categoria (aba do site) e cadastre os produtos dela. Categoria nova = aba nova no menu.
        </p>
      </div>

      {msg && <p className="mt-4 rounded-xl bg-blue-soft p-3 text-sm text-blue-deep">{msg}</p>}

      {/* Seletor de categoria */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {categories.map(([slug]) => (
          <button
            key={slug}
            onClick={() => { setSelected(slug); setForm(null); setEditing(false) }}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              selected === slug
                ? 'bg-blue-deep text-cream'
                : 'border border-ink/15 bg-white text-ink/70 hover:border-blue/40'
            }`}
          >
            {categoryLabel(slug)}
          </button>
        ))}
        <button
          onClick={() => setShowNewCat((v) => !v)}
          className="rounded-full border border-dashed border-gold bg-gold/10 px-4 py-2 text-sm font-semibold text-blue-deep hover:bg-gold/20"
        >
          + Nova categoria
        </button>
      </div>

      {showNewCat && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-gold/40 bg-gold/5 p-4">
          <input
            className={`${field} max-w-xs`}
            placeholder="Nome da categoria (ex: Páscoa, Aniversários)"
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && createCategory()}
            autoFocus
          />
          <button onClick={createCategory} className="rounded-full bg-gold px-5 py-2 text-sm font-bold text-blue-deep hover:bg-gold-deep">
            Criar categoria
          </button>
          <button onClick={() => setShowNewCat(false)} className="text-sm text-ink/50 hover:underline">
            cancelar
          </button>
        </div>
      )}

      {/* Painel da categoria selecionada */}
      {selectedEntry ? (
        <section className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-blue-deep">
              {categoryLabel(selectedEntry[0])}
              <span className="ml-2 text-sm font-normal text-ink/40">/{selectedEntry[0]}</span>
            </h2>
            <button
              onClick={startNew}
              className="rounded-full bg-gold px-5 py-2 text-sm font-bold text-blue-deep hover:bg-gold-deep"
            >
              + Adicionar produto
            </button>
          </div>

          {/* Formulário */}
          {form && (
            <form onSubmit={save} className="mt-4 rounded-2xl border border-gold/40 bg-white p-6">
              <h2 className="font-display text-xl font-semibold">
                {editing ? `Editar: ${form.name}` : `Novo produto em ${categoryLabel(selectedEntry[0])}`}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2">
                  <span className="text-xs font-semibold text-ink/60">Nome *</span>
                  <input required className={field} value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </label>
                <label className="sm:col-span-2">
                  <span className="text-xs font-semibold text-ink/60">Descrição</span>
                  <textarea rows={3} className={field} value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </label>
                <div>
                  <span className="text-xs font-semibold text-ink/60">Categoria</span>
                  <p className="mt-1 rounded-xl border border-ink/10 bg-cream px-3 py-2 text-sm font-semibold text-blue-deep">
                    {categoryLabel(slugify(form.category))}
                  </p>
                </div>
                <label>
                  <span className="text-xs font-semibold text-ink/60">Subcategoria (opcional)</span>
                  <input className={field} value={form.subcategory} placeholder="ex: doces, salgados"
                    onChange={(e) => setForm({ ...form, subcategory: e.target.value })} />
                </label>
                <label>
                  <span className="text-xs font-semibold text-ink/60">Preço (R$) *</span>
                  <input required type="number" step="0.01" min="0" className={field} value={form.priceFrom}
                    onChange={(e) => setForm({ ...form, priceFrom: e.target.value })} />
                </label>
                <label>
                  <span className="text-xs font-semibold text-ink/60">Unidade</span>
                  <input className={field} value={form.unit} placeholder="unidade, caixa, kg..."
                    onChange={(e) => setForm({ ...form, unit: e.target.value })} />
                </label>
                <label>
                  <span className="text-xs font-semibold text-ink/60">Imagem (URL ou /img/...)</span>
                  <input className={field} value={form.image} placeholder="/img/natal-2.jpg ou link"
                    onChange={(e) => setForm({ ...form, image: e.target.value })} />
                </label>
                <label className="sm:col-span-2">
                  <span className="text-xs font-semibold text-ink/60">Fotos extras (separadas por vírgula)</span>
                  <input className={field} value={form.images} placeholder="/img/acervo/bem-casado-2.jpg, /img/acervo/bem-casado-preparo.jpg"
                    onChange={(e) => setForm({ ...form, images: e.target.value })} />
                </label>
                {[form.image, ...form.images.split(',')]
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .length > 0 && (
                  <div className="sm:col-span-2">
                    <span className="text-xs font-semibold text-ink/60">Pré-visualização (como o cliente verá)</span>
                    <div className="mt-1 flex gap-2 overflow-x-auto pb-1">
                      {[form.image, ...form.images.split(',')]
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .map((src, i) => (
                          <div key={i} className="relative shrink-0">
                            <img src={src} alt="" className="h-20 w-20 rounded-xl border border-ink/10 object-cover" />
                            {i === 0 && (
                              <span className="absolute bottom-1 left-1 rounded bg-blue-deep px-1.5 py-0.5 text-[9px] font-bold text-cream">
                                CAPA
                              </span>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                )}
                <label>
                  <span className="text-xs font-semibold text-ink/60">Selo (badge)</span>
                  <input className={field} value={form.badge} placeholder="Especial Natal"
                    onChange={(e) => setForm({ ...form, badge: e.target.value })} />
                </label>
                <label>
                  <span className="text-xs font-semibold text-ink/60">Prazo de encomenda (opcional)</span>
                  <input type="date" className={field} value={form.orderDeadline}
                    onChange={(e) => setForm({ ...form, orderDeadline: e.target.value })} />
                </label>
                <label>
                  <span className="text-xs font-semibold text-ink/60">Estoque (vazio = ilimitado)</span>
                  <input type="number" min="0" className={field} value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })} />
                </label>
              </div>
              <div className="mt-4 flex flex-wrap gap-5">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                  Visível no site
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.quoteOnly}
                    onChange={(e) => setForm({ ...form, quoteOnly: e.target.checked })} />
                  Sob cotação (pedido via WhatsApp)
                </label>
              </div>
              <div className="mt-6 flex gap-3">
                <button type="submit" className="rounded-full bg-blue-deep px-6 py-2.5 text-sm font-bold text-cream hover:bg-blue">
                  Salvar
                </button>
                <button type="button" onClick={() => { setForm(null); setEditing(false) }}
                  className="rounded-full border border-ink/15 px-6 py-2.5 text-sm font-semibold text-ink/60">
                  Cancelar
                </button>
              </div>
            </form>
          )}

          {/* Produtos da categoria */}
          <div className="mt-4 overflow-hidden rounded-2xl border border-ink/10 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-cream text-left text-xs uppercase text-ink/60">
                <tr>
                  <th className="px-4 py-2">Produto</th>
                  <th className="px-4 py-2">Preço</th>
                  <th className="px-4 py-2">Estoque</th>
                  <th className="px-4 py-2">Prazo</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {selectedEntry[1].items.map((p) => (
                  <tr key={p.id} className={`border-t border-ink/5 ${p.active === false ? 'opacity-50' : ''}`}>
                    <td className="px-4 py-2.5">
                      <p className="font-semibold">{p.name}</p>
                      {p.subcategory && <p className="text-xs text-ink/40">{p.subcategory}</p>}
                    </td>
                    <td className="px-4 py-2.5">{p.quoteOnly ? 'Sob cotação' : formatBRL(p.priceFrom)}</td>
                    <td className="px-4 py-2.5">{p.stock == null ? '∞' : p.stock}</td>
                    <td className="px-4 py-2.5 text-xs">{p.orderDeadline ?? '—'}</td>
                    <td className="px-4 py-2.5">
                      <button
                        onClick={() => toggleActive(p)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          p.active !== false ? 'bg-green-100 text-green-700' : 'bg-ink/10 text-ink/50'
                        }`}
                      >
                        {p.active !== false ? 'No ar' : 'Oculto'}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        onClick={() => { setForm(toForm(p)); setEditing(true) }}
                        className="mr-2 text-xs font-semibold text-blue hover:underline"
                      >
                        editar
                      </button>
                      <button onClick={() => remove(p)} className="text-xs font-semibold text-red-600 hover:underline">
                        excluir
                      </button>
                    </td>
                  </tr>
                ))}
                {selectedEntry[1].items.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-ink/40">
                      Nenhum produto nesta categoria ainda — clique em "Adicionar produto".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <p className="mt-8 rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center text-ink/50">
          Selecione uma categoria acima para ver e gerenciar os produtos dela.
        </p>
      )}
    </div>
  )
}
