import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../store/CartContext'
import { formatBRL, isOrderExpired, orderDeadlineOf } from '../data/products'
import { orderLink, store } from '../data/site'
import { createOrder, loadOrders, normalizeStatus, type Order, type OrderStatus } from '../lib/orders'
import { api } from '../lib/api'

const SINAL = 0.5

export default function Checkout() {
  const { items, total, clear } = useCart()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [order, setOrder] = useState<Order | null>(null)

  if (order) {
    const sinal = total * SINAL
    const msg = [
      `Olá! Vim pelo site da Le Petit. Segue minha encomenda ${order.code}:`,
      '',
      ...order.items.map(
        (it) => `• ${it.qty}× ${it.name}${it.note ? ` (${it.note})` : ''} — ${formatBRL(it.unitPrice * it.qty)}`,
      ),
      '',
      `Total: ${formatBRL(order.total)}`,
      `Sinal de 50% (Pix): ${formatBRL(sinal)}`,
      `Nome: ${order.customerName}`,
      `WhatsApp: ${order.customerPhone}`,
      '',
      'Pode me passar a chave Pix para o sinal? Obrigado!',
    ].join('\n')

    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gold text-4xl">✓</div>
        <h1 className="mt-6 font-display text-4xl font-bold text-blue-deep">Pedido criado!</h1>
        <p className="mt-3 text-ink/70">
          Seu código é <strong className="text-blue-deep">{order.code}</strong>. Agora envie o
          pedido para a Flávia no WhatsApp — ela confirma o sinal de 50% e te dá todas as
          instruções de retirada.
        </p>
        <div className="mt-8 rounded-2xl border border-gold/40 bg-gold-soft/40 p-6 text-left">
          <p className="text-sm font-semibold uppercase tracking-wide text-gold-deep">Próximos passos</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-ink/80">
            <li>Toque em "Enviar pelo WhatsApp" abaixo</li>
            <li>Envie a mensagem com seu pedido e código</li>
            <li>Pague o sinal de 50% via Pix quando ela passar a chave</li>
            <li>Acompanhe o status em "Meus pedidos"</li>
          </ol>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <a
            href={orderLink(msg)}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-[#25D366] px-8 py-3 font-bold text-white transition hover:opacity-90"
          >
            Enviar pedido pelo WhatsApp
          </a>
          <Link to="/pedidos" className="rounded-full bg-blue-deep px-8 py-3 font-bold text-cream transition hover:bg-blue">
            Ver meus pedidos
          </Link>
          <Link to="/" className="rounded-full border border-ink/20 px-8 py-3 font-bold text-ink/70 transition hover:border-gold/60">
            Continuar comprando
          </Link>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Seu carrinho está vazio</h1>
        <Link to="/" className="mt-4 inline-block text-blue underline">
          Escolher produtos
        </Link>
      </div>
    )
  }

  const sinal = total * SINAL
  const expiredItems = items.filter((it) => isOrderExpired(it.product))
  const field =
    'w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none focus:border-blue'

  const submit = async () => {
    // 1) Tenta registrar no backend (gera código oficial e notifica a Flávia)
    try {
      const res = await api<Order>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customer: {
            name: name || 'Cliente do site',
            email: '',
            phone: phone,
            cep: '',
            address: '',
            paymentMethod: 'PIX',
          },
          items: items.map((it) => ({
            productId: it.product.id,
            qty: it.qty,
            note: it.note ?? null,
          })),
        }),
      })
      const local = createOrder({
        customerName: name || 'Cliente do site',
        customerPhone: phone,
        items: items.map((it) => ({ product: it.product, qty: it.qty, note: it.note })),
        total,
      })
      // sobrescreve o código local temporário pelo oficial do servidor
      const orders = loadOrders().map((o) =>
        o.code === local.code
          ? { ...o, code: res.code, status: normalizeStatus(String(res.status)) as OrderStatus }
          : o,
      )
      localStorage.setItem('lepetit_orders', JSON.stringify(orders))
      clear()
      setOrder({ ...local, code: res.code, status: normalizeStatus(String(res.status)) as OrderStatus })
      window.scrollTo(0, 0)
      return
    } catch {
      // backend indisponível: pedido fica só local + WhatsApp
    }
    const o = createOrder({
      customerName: name || 'Cliente do site',
      customerPhone: phone,
      items: items.map((it) => ({ product: it.product, qty: it.qty, note: it.note })),
      total,
    })
    clear()
    setOrder(o)
    window.scrollTo(0, 0)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold text-blue-deep">Finalizar encomenda</h1>
      <p className="mt-2 text-ink/60">
        Ao confirmar, seu pedido ganha um código e você envia tudo para a Flávia no WhatsApp.
        Encomendas de Natal: sinal de 50% via Pix e retirada em 24/12, a partir das 15h,
        na Estrada da Saudade.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <section className="rounded-2xl border border-ink/10 bg-white p-6">
            <h2 className="mb-4 font-display text-xl font-semibold">Seus dados</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                placeholder="Seu nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={field}
              />
              <input
                placeholder="Seu WhatsApp"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={field}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-gold/40 bg-gold-soft/40 p-6">
            <h2 className="mb-2 font-display text-xl font-semibold">Pagamento</h2>
            <p className="text-sm text-ink/70">
              Após enviar o pedido, a Flávia passa a chave Pix. O sinal de{' '}
              <strong>{formatBRL(sinal)}</strong> (50%) garante sua encomenda — o restante é
              pago no ato da retirada.
            </p>
          </section>
        </div>

        <aside className="lg:col-span-2">
          <div className="sticky top-20 rounded-2xl border border-ink/10 bg-white p-6">
            <h2 className="mb-4 font-display text-xl font-semibold">Resumo</h2>
            <ul className="space-y-3">
              {items.map((it) => (
                <li key={it.product.id} className="flex justify-between gap-3 text-sm">
                  <span>
                    {it.qty}× {it.product.name}
                    {it.note && <span className="block text-xs text-ink/50">{it.note}</span>}
                  </span>
                  <span className="shrink-0 font-semibold">{formatBRL(it.product.priceFrom * it.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1 border-t border-ink/10 pt-4 text-sm">
              <div className="flex justify-between text-ink/60">
                <span>Total estimado</span><span>{formatBRL(total)}</span>
              </div>
              <div className="flex justify-between text-ink/60">
                <span>Sinal de 50% (Pix)</span><span className="font-semibold text-blue-deep">{formatBRL(sinal)}</span>
              </div>
            </div>
            {expiredItems.length > 0 && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <p className="font-bold">Fora do prazo de encomenda:</p>
                <ul className="mt-1 list-disc pl-5">
                  {expiredItems.map((it) => (
                    <li key={it.product.id}>
                      {it.product.name} — prazo encerrado em{' '}
                      {orderDeadlineOf(it.product)?.split('-').reverse().join('/')}
                    </li>
                  ))}
                </ul>
                <p className="mt-2">Remova esses itens do carrinho para continuar.</p>
              </div>
            )}
            <button
              onClick={submit}
              disabled={expiredItems.length > 0}
              className="mt-6 w-full rounded-full bg-gold py-4 font-bold text-blue-deep transition hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50"
            >
              Criar pedido e enviar pelo WhatsApp
            </button>
            <p className="mt-3 text-center text-xs text-ink/50">
              📲 Retirada: {store.pickupAddress} — 24/12 a partir das 15h
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
