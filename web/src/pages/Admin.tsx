import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../store/AuthContext'

interface Dashboard {
  ordersCount: number
  revenue: number
  avgTicket: number
  byStatus: Record<string, number>
  byPaymentMethod: Record<string, number>
  revenueByDay: Record<string, number>
  recentOrders: {
    code: string
    customerName: string
    customerPhone: string
    status: string
    total: number
    paymentMethod: string
    trackingCode: string | null
    createdAt: string
  }[]
}

const STATUS_LABEL: Record<string, string> = {
  RECEBIDO: 'Recebido',
  SINAL_CONFIRMADO: 'Sinal confirmado',
  EM_PRODUCAO: 'Em produção',
  PRONTO_RETIRADA: 'Pronto p/ retirada',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado',
}
const STATUS_FLOW = ['RECEBIDO', 'SINAL_CONFIRMADO', 'EM_PRODUCAO', 'PRONTO_RETIRADA', 'ENTREGUE']

const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export default function Admin() {
  const { user } = useAuth()
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState('')
  const [days, setDays] = useState(30)

  const load = () => {
    const to = new Date().toISOString().slice(0, 10)
    const from = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10)
    api<Dashboard>(`/api/admin/dashboard?from=${from}&to=${to}`)
      .then(setData)
      .catch((e) => setError(e.message))
  }

  useEffect(load, [days])

  const setStatus = async (code: string, status: string) => {
    await api(`/api/admin/orders/${code}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
    load()
  }

  if (user?.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-blue-deep">Acesso restrito</h1>
        <p className="mt-3 text-ink/60">Você não tem permissão para ver esta página.</p>
        <Link to="/" className="mt-4 inline-block text-blue underline">Voltar à loja</Link>
      </div>
    )
  }

  if (error) return <div className="p-10 text-center text-red-600">{error}</div>
  if (!data) return <div className="p-10 text-center text-ink/50">Carregando...</div>

  const maxRevenue = Math.max(1, ...Object.values(data.revenueByDay).map(Number))

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-blue-deep">Painel Le Petit</h1>
          <p className="text-sm text-ink/50">Visão geral — últimos {days} dias</p>
        </div>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="rounded-xl border border-ink/15 bg-white px-4 py-2 text-sm"
        >
          <option value={7}>7 dias</option>
          <option value={30}>30 dias</option>
          <option value={90}>90 dias</option>
          <option value={365}>1 ano</option>
        </select>
      </div>

      {/* Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <p className="text-sm text-ink/50">Pedidos</p>
          <p className="mt-1 font-display text-3xl font-bold text-blue-deep">{data.ordersCount}</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <p className="text-sm text-ink/50">Faturamento</p>
          <p className="mt-1 font-display text-3xl font-bold text-gold-deep">{brl(data.revenue)}</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <p className="text-sm text-ink/50">Ticket médio</p>
          <p className="mt-1 font-display text-3xl font-bold text-blue-deep">{brl(data.avgTicket)}</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <p className="text-sm text-ink/50">Pagamento</p>
          <p className="mt-2 space-x-2 text-xs">
            {Object.entries(data.byPaymentMethod).map(([k, v]) => (
              <span key={k} className="rounded-full bg-cream-dark px-2 py-1 font-semibold">{k}: {v}</span>
            ))}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Fluxo de caixa */}
        <section className="rounded-2xl border border-ink/10 bg-white p-6 lg:col-span-2">
          <h2 className="font-display text-xl font-semibold">Fluxo de caixa</h2>
          <p className="text-xs text-ink/50">Faturamento por dia</p>
          <div className="mt-6 flex h-40 items-end gap-1">
            {Object.entries(data.revenueByDay).map(([day, v]) => (
              <div key={day} className="group relative flex-1">
                <div
                  className="rounded-t bg-blue transition group-hover:bg-gold"
                  style={{ height: `${Math.max(4, (Number(v) / maxRevenue) * 100)}%` }}
                />
                <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-ink px-2 py-1 text-[10px] text-cream opacity-0 group-hover:opacity-100">
                  {day.slice(5)} · {brl(Number(v))}
                </span>
              </div>
            ))}
            {Object.keys(data.revenueByDay).length === 0 && (
              <p className="w-full text-center text-sm text-ink/40">Sem vendas no período ainda.</p>
            )}
          </div>
        </section>

        {/* Status */}
        <section className="rounded-2xl border border-ink/10 bg-white p-6">
          <h2 className="font-display text-xl font-semibold">Pedidos por status</h2>
          <ul className="mt-4 space-y-3">
            {STATUS_FLOW.map((s) => (
              <li key={s} className="flex items-center justify-between">
                <span className="text-sm">{STATUS_LABEL[s]}</span>
                <span className="rounded-full bg-blue-soft px-3 py-1 text-sm font-bold text-blue-deep">
                  {data.byStatus[s] ?? 0}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-xl bg-cream-dark p-3 text-center text-xs text-ink/60">
            Status atualizado aqui aparece em tempo real na página "Meus pedidos" do cliente.
          </p>
        </section>
      </div>

      {/* Pedidos recentes */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-white">
        <div className="border-b border-ink/10 px-6 py-4">
          <h2 className="font-display text-xl font-semibold">Pedidos recentes</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-cream text-left text-xs uppercase text-ink/50">
              <tr>
                <th className="px-6 py-3">Código</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Data</th>
                <th className="px-4 py-3">Pagamento</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">WhatsApp</th>
              </tr>
            </thead>
            <tbody>
              {data.recentOrders.map((o) => (
                <tr key={o.code} className="border-t border-ink/5">
                  <td className="px-6 py-3 font-mono font-semibold">{o.code}</td>
                  <td className="px-4 py-3">{o.customerName}</td>
                  <td className="px-4 py-3 text-ink/60">{o.createdAt.slice(0, 10)}</td>
                  <td className="px-4 py-3">{o.paymentMethod}</td>
                  <td className="px-4 py-3 font-semibold">{brl(o.total)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => setStatus(o.code, e.target.value)}
                      className="rounded-lg border border-ink/15 bg-cream px-2 py-1 text-xs"
                    >
                      {STATUS_FLOW.map((s) => (
                        <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                      ))}
                      <option value="CANCELADO">Cancelado</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    {o.customerPhone ? (
                      <a
                        href={`https://wa.me/55${o.customerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá! Aqui é da Le Petit sobre seu pedido ${o.code}.`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full bg-[#25D366] px-3 py-1 text-xs font-bold text-white hover:opacity-90"
                      >
                        WhatsApp
                      </a>
                    ) : (
                      <span className="text-xs text-ink/40">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {data.recentOrders.length === 0 && (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-ink/40">Nenhum pedido ainda.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
