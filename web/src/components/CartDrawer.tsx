import { Link } from 'react-router-dom'
import { useCart } from '../store/CartContext'
import { formatBRL } from '../data/products'

export default function CartDrawer() {
  const { items, isOpen, setOpen, setQty, remove, total, count } = useCart()

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <h2 className="font-display text-xl font-semibold">Seu carrinho ({count})</h2>
          <button onClick={() => setOpen(false)} className="text-2xl text-ink/50 hover:text-ink" aria-label="Fechar">
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <p className="text-center text-ink/50">
              Carrinho vazio.{' '}
              <Link to="/" onClick={() => setOpen(false)} className="text-blue underline">
                Ver produtos
              </Link>
            </p>
          ) : (
            <ul className="space-y-4">
              {items.map((it) => (
                <li key={it.product.id} className="flex gap-3 rounded-xl bg-white p-3 shadow-sm">
                  {it.product.image ? (
                    <img src={it.product.image} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-blue-soft font-display text-xl font-bold text-blue/40">
                      {it.product.name.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{it.product.name}</p>
                    <p className="text-xs text-ink/50">{it.product.unit}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button onClick={() => setQty(it.product.id, it.qty - 1)} className="h-6 w-6 rounded border border-ink/20 text-sm">−</button>
                      <span className="w-6 text-center text-sm font-semibold">{it.qty}</span>
                      <button onClick={() => setQty(it.product.id, it.qty + 1)} className="h-6 w-6 rounded border border-ink/20 text-sm">+</button>
                      <button onClick={() => remove(it.product.id)} className="ml-auto text-xs text-red-600 hover:underline">
                        remover
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-blue-deep">{formatBRL(it.product.priceFrom * it.qty)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-ink/10 p-5">
            <div className="mb-3 flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-blue-deep">{formatBRL(total)}</span>
            </div>
            <p className="mb-3 text-xs text-ink/50">
              * Encomendas de Natal: sinal de 50% e retirada em 24/12 na Estrada da Saudade.
              Seu carrinho fica salvo neste dispositivo.
            </p>
            <Link
              to="/checkout"
              onClick={() => setOpen(false)}
              className="block rounded-full bg-blue-deep py-3 text-center font-bold text-cream transition hover:bg-blue"
            >
              Enviar pedido pelo WhatsApp
            </Link>
          </div>
        )}
      </aside>
    </div>
  )
}
