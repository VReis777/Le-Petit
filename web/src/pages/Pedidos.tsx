import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatBRL } from '../data/products'
import { api } from '../lib/api'
import { useAuth } from '../store/AuthContext'
import AdminOrders from './AdminOrders'
import {
  loadOrders,
  normalizeStatus,
  STATUS_FLOW,
  statusIndex,
  updateLocalStatus,
  type Order,
  type OrderStatus,
} from '../lib/orders'

function OrderCard({ order }: { order: Order }) {
  const cancelled = order.status === 'CANCELADO'
  const currentIdx = statusIndex(order.status)
  const idx = cancelled ? STATUS_FLOW.length : Math.min(Math.max(currentIdx, 0), STATUS_FLOW.length - 1)
  const date = new Date(order.createdAt).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <article className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${cancelled ? 'border-red-200' : 'border-ink/10'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 bg-cream px-5 py-3">
        <div>
          <p className="font-mono text-sm font-bold text-blue-deep">{order.code}</p>
          <p className="text-xs text-ink/50">{date}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${cancelled ? 'bg-red-100 text-red-700' : 'bg-gold/20 text-gold-deep'}`}>
          {cancelled ? 'Cancelado' : STATUS_FLOW[idx].label}
        </span>
      </div>

      <div className="px-5 py-4">
        <ul className="space-y-1 text-sm text-ink/80">
          {order.items.map((it, i) => (
            <li key={i} className="flex justify-between gap-3">
              <span>
                {it.qty}× {it.name}
                {it.note && <span className="block text-xs text-ink/50">{it.note}</span>}
              </span>
              <span className="shrink-0 font-medium">{formatBRL(it.unitPrice * it.qty)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 border-t border-ink/10 pt-3 text-right font-bold text-blue-deep">
          Total: {formatBRL(order.total)}
        </p>
      </div>

      {/* Timeline estilo iFood */}
      {!cancelled && (
        <div className="border-t border-ink/10 bg-cream/60 px-5 py-4">
          <ol className="flex items-center">
            {STATUS_FLOW.map((s, i) => {
              const done = i <= currentIdx
              const current = i === currentIdx
              return (
                <li key={s.id} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center">
                    <span
                      className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold ${
                        done ? 'bg-blue-deep text-gold' : 'bg-ink/10 text-ink/40'
                      } ${current ? 'ring-2 ring-gold ring-offset-2' : ''}`}
                    >
                      {done ? '✓' : i + 1}
                    </span>
                    <span className={`mt-1 hidden text-center text-[10px] leading-tight sm:block ${done ? 'font-semibold text-blue-deep' : 'text-ink/40'}`}>
                      {s.label}
                    </span>
                  </div>
                  {i < STATUS_FLOW.length - 1 && (
                    <div className={`mx-1 mb-4 h-0.5 flex-1 sm:mb-5 ${i < currentIdx ? 'bg-blue-deep' : 'bg-ink/10'}`} />
                  )}
                </li>
              )
            })}
          </ol>
          <p className="mt-3 text-center text-xs text-ink/50">
            {STATUS_FLOW[Math.max(0, currentIdx)].hint}
          </p>
        </div>
      )}
    </article>
  )
}

export default function Pedidos() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    const local = loadOrders()
    setOrders(local)
    // atualiza status de cada pedido consultando o backend (público por código)
    local.forEach((o) => {
      api<{ status: string }>(`/api/orders/${o.code}`)
        .then((res) => {
          const st = normalizeStatus(res.status) as OrderStatus
          updateLocalStatus(o.code, st)
          setOrders((prev) => prev.map((x) => (x.code === o.code ? { ...x, status: st } : x)))
        })
        .catch(() => {})
    })
  }, [])

  if (isAdmin) return <AdminOrders />

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold text-blue-deep">Minhas encomendas</h1>
      <p className="mt-2 text-ink/60">
        Acompanhe aqui o status dos seus pedidos — atualizado em tempo real.
      </p>

      {orders.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-ink/20 bg-white p-12 text-center">
          <p className="font-display text-2xl font-semibold text-blue-deep">Nenhuma encomenda ainda</p>
          <p className="mt-2 text-sm text-ink/60">
            Quando você criar um pedido, ele aparece aqui com o código e o status.
          </p>
          <Link to="/natal" className="mt-6 inline-block rounded-full bg-blue-deep px-6 py-3 font-bold text-cream transition hover:bg-blue">
            Ver cardápio de Natal
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((o) => (
            <OrderCard key={o.code} order={o} />
          ))}
        </div>
      )}
    </div>
  )
}
