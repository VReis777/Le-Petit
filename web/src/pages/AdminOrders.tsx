import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { formatBRL } from '../data/products'

interface AdminOrderItem {
  productId: string
  productName: string
  qty: number
  unitPrice: number
  note?: string | null
}

interface AdminOrder {
  id: number
  code: string
  customerName: string
  customerEmail: string
  customerPhone: string
  cep: string
  address: string
  paymentMethod: string
  status: string
  total: number
  shipping: number
  trackingCode: string | null
  priority: number
  sinalPaid: boolean
  paidInFull: boolean
  createdAt: string
  items: AdminOrderItem[]
}

interface Visits {
  total: number
  byPath: { path: string; count: number }[]
  byDay: { date: string; count: number }[]
}

interface PanelUser {
  id: number
  email: string
  role: string
  createdAt: string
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
const brl = (v: number) => formatBRL(v)
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

type Tab = 'pedidos' | 'fluxo' | 'visitas' | 'usuarios'

export default function AdminOrders() {
  const [tab, setTab] = useState<Tab>('pedidos')
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [visits, setVisits] = useState<Visits | null>(null)
  const [error, setError] = useState('')
  const [users, setUsers] = useState<PanelUser[]>([])
  const [newEmail, setNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newRole, setNewRole] = useState<'ADMIN' | 'CUSTOMER'>('CUSTOMER')
  const [userMsg, setUserMsg] = useState('')

  const load = () => {
    api<AdminOrder[]>('/api/admin/orders').then(setOrders).catch((e) => setError(e.message))
  }

  const loadUsers = () => {
    api<PanelUser[]>('/api/admin/users').then(setUsers).catch(() => {})
  }

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setUserMsg('')
    try {
      await api('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          email: newEmail,
          password: newPassword || undefined,
          role: newRole,
        }),
      })
      setNewEmail('')
      setNewPassword('')
      setUserMsg('Usuário criado com sucesso.')
      loadUsers()
    } catch (err) {
      setUserMsg(err instanceof Error ? err.message : 'Erro ao criar usuário')
    }
  }

  const deleteUser = async (id: number) => {
    if (!window.confirm('Remover este usuário?')) return
    await api(`/api/admin/users/${id}`, { method: 'DELETE' })
    loadUsers()
  }

  useEffect(() => {
    load()
    loadUsers()
    api<Visits>('/api/stats/visits').then(setVisits).catch(() => {})
  }, [])

  const patchOrder = async (code: string, body: Record<string, unknown>) => {
    await api(`/api/admin/orders/${code}/status`, { method: 'PATCH', body: JSON.stringify(body) })
    load()
  }

  const setStatus = (code: string, status: string) => patchOrder(code, { status })

  const togglePay = (o: AdminOrder, field: 'sinalPaid' | 'paidInFull') =>
    patchOrder(o.code, { [field]: !o[field] })

  const deleteOrder = async (o: AdminOrder) => {
    if (!window.confirm(`Excluir o pedido ${o.code} de ${o.customerName}?`)) return
    await api(`/api/admin/orders/${o.code}`, { method: 'DELETE' })
    load()
  }

  const maxPriority = useMemo(() => Math.max(0, ...orders.map((o) => o.priority ?? 0)), [orders])

  const setPriority = async (o: AdminOrder) => {
    const next = (o.priority ?? 0) > 0 ? 0 : maxPriority + 1
    await api(`/api/admin/orders/${o.code}/priority`, {
      method: 'PATCH',
      body: JSON.stringify({ priority: next }),
    })
    load()
  }

  const counts = useMemo(() => {
    const m: Record<string, number> = {}
    orders.forEach((o) => { m[o.status] = (m[o.status] ?? 0) + 1 })
    return m
  }, [orders])

  const tabs: { id: Tab; label: string }[] = [
    { id: 'pedidos', label: `Pedidos (${orders.length})` },
    { id: 'fluxo', label: 'Fluxo de pedidos' },
    { id: 'visitas', label: 'Visitas do site' },
    { id: 'usuarios', label: 'Usuários' },
  ]

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold text-blue-deep">Painel de pedidos</h1>
      <p className="mt-2 text-ink/60">
        Gerencie as encomendas — prioridade primeiro, depois quem pediu antes.
      </p>

      {/* Abas */}
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
              tab === t.id ? 'bg-blue-deep text-cream' : 'border border-ink/15 bg-white text-ink/70 hover:border-gold/60'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <p className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {/* ===== Pedidos ===== */}
      {tab === 'pedidos' && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 && !error && (
            <p className="rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center text-ink/50">
              Nenhum pedido ainda.
            </p>
          )}
          {orders.map((o, idx) => (
            <article
              key={o.code}
              className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${
                (o.priority ?? 0) > 0 ? 'border-gold/60 ring-1 ring-gold/40' : 'border-ink/10'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 bg-cream px-5 py-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-blue-deep">#{idx + 1} · {o.code}</span>
                  {(o.priority ?? 0) > 0 && (
                    <span className="rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold uppercase text-blue-deep">
                      ★ Prioritário
                    </span>
                  )}
                  <span className="text-xs text-ink/50">{fmtDate(o.createdAt)}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {/* Pagamento: sinal 50% e total */}
                  <button
                    onClick={() => togglePay(o, 'sinalPaid')}
                    title="Marcar sinal de 50% como pago"
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                      o.sinalPaid ? 'bg-green-500 text-white' : 'bg-ink/10 text-ink/50 hover:bg-green-100'
                    }`}
                  >
                    {o.sinalPaid ? '✓ Sinal' : 'Sinal'}
                  </button>
                  <button
                    onClick={() => togglePay(o, 'paidInFull')}
                    title="Marcar pedido como totalmente pago"
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                      o.paidInFull ? 'bg-blue-600 text-white' : 'bg-ink/10 text-ink/50 hover:bg-blue-100'
                    }`}
                  >
                    {o.paidInFull ? '✓ Total' : 'Total'}
                  </button>
                  <select
                    value={o.status}
                    onChange={(e) => setStatus(o.code, e.target.value)}
                    className="rounded-lg border border-ink/15 bg-white px-2 py-1 text-xs"
                  >
                    {STATUS_FLOW.map((s) => (
                      <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                    ))}
                    <option value="CANCELADO">Cancelado</option>
                  </select>
                  {o.customerPhone && (
                    <a
                      href={`https://wa.me/55${o.customerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá! Aqui é da Le Petit sobre seu pedido ${o.code}.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-[#25D366] px-3 py-1 text-xs font-bold text-white hover:opacity-90"
                    >
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>

              <div className="px-5 py-4">
                <p className="text-sm font-semibold text-ink">
                  {o.customerName}
                  {o.customerPhone && <span className="ml-2 font-normal text-ink/50">{o.customerPhone}</span>}
                </p>
                <ul className="mt-2 space-y-1 text-sm text-ink/80">
                  {o.items.map((it, i) => (
                    <li key={i} className="flex justify-between gap-3">
                      <span>
                        {it.qty}× {it.productName}
                        {it.note && <span className="block text-xs text-ink/50">{it.note}</span>}
                      </span>
                      <span className="shrink-0 font-medium">{brl(it.unitPrice * it.qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-3">
                  <p className="font-bold text-blue-deep">
                    Total: {brl(o.total)}
                    {o.paidInFull && <span className="ml-2 text-xs font-semibold text-green-600">Pago integral</span>}
                    {!o.paidInFull && o.sinalPaid && <span className="ml-2 text-xs font-semibold text-amber-600">Só o sinal</span>}
                    {!o.sinalPaid && !o.paidInFull && <span className="ml-2 text-xs font-semibold text-red-500">Não pago</span>}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => deleteOrder(o)}
                      className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Excluir
                    </button>
                    <button
                      onClick={() => setPriority(o)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                        (o.priority ?? 0) > 0
                          ? 'border border-ink/20 text-ink/60 hover:border-red-300 hover:text-red-600'
                          : 'bg-gold text-blue-deep hover:bg-gold-deep'
                      }`}
                      title={(o.priority ?? 0) > 0 ? 'Remover prioridade' : 'Mover para o topo da fila'}
                    >
                      {(o.priority ?? 0) > 0 ? 'Remover prioridade' : '▲ Priorizar'}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ===== Fluxo ===== */}
      {tab === 'fluxo' && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STATUS_FLOW.map((s) => (
            <div key={s} className="rounded-2xl border border-ink/10 bg-white p-5 text-center">
              <p className="text-sm font-semibold text-ink/70">{STATUS_LABEL[s]}</p>
              <p className="mt-1 font-display text-4xl font-bold text-blue-deep">{counts[s] ?? 0}</p>
            </div>
          ))}
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
            <p className="text-sm font-semibold text-red-600">Cancelado</p>
            <p className="mt-1 font-display text-4xl font-bold text-red-600">{counts.CANCELADO ?? 0}</p>
          </div>
        </div>
      )}

      {/* ===== Visitas ===== */}
      {tab === 'visitas' && (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-ink/10 bg-white p-6 text-center">
            <p className="text-sm font-semibold text-ink/70">Total de visitas registradas</p>
            <p className="mt-1 font-display text-5xl font-bold text-blue-deep">{visits?.total ?? '—'}</p>
          </div>
          {visits && visits.byDay.length > 0 && (
            <section className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
              <div className="border-b border-ink/10 px-6 py-4">
                <h2 className="font-display text-lg font-semibold">Visitas por dia (últimos 30 dias)</h2>
              </div>
              <table className="w-full text-sm">
                <tbody>
                  {[...visits.byDay].reverse().map((d) => (
                    <tr key={d.date} className="border-t border-ink/5">
                      <td className="px-6 py-2">{d.date.split('-').reverse().join('/')}</td>
                      <td className="px-6 py-2 text-right font-semibold">{Number(d.count)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          {visits && visits.byPath.length > 0 && (
            <section className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
              <div className="border-b border-ink/10 px-6 py-4">
                <h2 className="font-display text-lg font-semibold">Páginas mais visitadas</h2>
              </div>
              <table className="w-full text-sm">
                <tbody>
                  {visits.byPath.map((p) => (
                    <tr key={p.path} className="border-t border-ink/5">
                      <td className="px-6 py-2 font-mono text-xs">{p.path}</td>
                      <td className="px-6 py-2 text-right font-semibold">{Number(p.count)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          {visits && visits.total === 0 && (
            <p className="rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center text-ink/50">
              Nenhuma visita registrada ainda.
            </p>
          )}
        </div>
      )}

      {/* ===== Usuários ===== */}
      {tab === 'usuarios' && (
        <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-6">
          <h2 className="font-display text-xl font-semibold">Usuários</h2>
          <p className="text-xs text-ink/50">
            Cadastre o e-mail da Flávia (ou de quem mais for acessar o painel). Senha em branco = <code>senh@123</code>.
          </p>
          <form onSubmit={createUser} className="mt-4 flex flex-wrap items-end gap-3">
            <label className="min-w-52 flex-1">
              <span className="text-xs font-semibold text-ink/60">E-mail</span>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="email@exemplo.com"
                className="mt-1 w-full rounded-xl border border-ink/15 bg-cream px-3 py-2 text-sm"
              />
            </label>
            <label className="w-40">
              <span className="text-xs font-semibold text-ink/60">Senha (opcional)</span>
              <input
                type="text"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="6 a 12 caracteres"
                maxLength={12}
                className="mt-1 w-full rounded-xl border border-ink/15 bg-cream px-3 py-2 text-sm"
              />
            </label>
            <label className="w-36">
              <span className="text-xs font-semibold text-ink/60">Tipo</span>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as 'ADMIN' | 'CUSTOMER')}
                className="mt-1 w-full rounded-xl border border-ink/15 bg-cream px-3 py-2 text-sm"
              >
                <option value="ADMIN">Admin</option>
                <option value="CUSTOMER">Cliente</option>
              </select>
            </label>
            <button
              type="submit"
              className="rounded-xl bg-blue px-5 py-2 text-sm font-bold text-white hover:bg-blue-deep"
            >
              Adicionar
            </button>
          </form>
          {userMsg && <p className="mt-3 text-sm text-ink/70">{userMsg}</p>}
          <ul className="mt-4 divide-y divide-ink/5">
            {users.map((u) => (
              <li key={u.id} className="flex items-center justify-between py-2 text-sm">
                <span>
                  {u.email}
                  <span className="ml-2 rounded-full bg-cream-dark px-2 py-0.5 text-[10px] font-bold uppercase text-ink/60">
                    {u.role === 'ADMIN' ? 'Admin' : 'Cliente'}
                  </span>
                </span>
                <button
                  onClick={() => deleteUser(u.id)}
                  className="text-xs text-red-600 hover:underline"
                >
                  remover
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
