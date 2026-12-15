import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Product } from '../data/products'

export interface CartItem {
  product: Product
  qty: number
  note?: string
}

interface CartCtx {
  items: CartItem[]
  add: (product: Product, qty?: number, note?: string) => void
  remove: (id: string) => void
  setQty: (id: string, qty: number) => void
  clear: () => void
  count: number
  total: number
  isOpen: boolean
  setOpen: (v: boolean) => void
}

const Ctx = createContext<CartCtx | null>(null)
const STORAGE_KEY = 'lepetit_cart'

function load(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load)
  const [isOpen, setOpen] = useState(false)

  // carrinho persistente: nunca expira até o cliente esvaziar
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const add = (product: Product, qty = 1, note?: string) => {
    setItems((prev) => {
      const i = prev.findIndex((it) => it.product.id === product.id && it.note === note)
      if (i >= 0) {
        const next = [...prev]
        next[i] = { ...next[i], qty: next[i].qty + qty }
        return next
      }
      return [...prev, { product, qty, note }]
    })
    setOpen(true)
  }

  const remove = (id: string) => setItems((prev) => prev.filter((it) => it.product.id !== id))
  const setQty = (id: string, qty: number) =>
    setItems((prev) =>
      qty <= 0 ? prev.filter((it) => it.product.id !== id) : prev.map((it) => (it.product.id === id ? { ...it, qty } : it)),
    )
  const clear = () => setItems([])

  const value = useMemo<CartCtx>(() => {
    const count = items.reduce((s, i) => s + i.qty, 0)
    const total = items.reduce((s, i) => s + i.qty * i.product.priceFrom, 0)
    return { items, add, remove, setQty, clear, count, total, isOpen, setOpen }
  }, [items, isOpen])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
