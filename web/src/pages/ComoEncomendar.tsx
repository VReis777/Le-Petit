import { Link } from 'react-router-dom'
import { store, orderLink } from '../data/site'

export default function ComoEncomendar() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold text-blue-deep">Como encomendar</h1>

      <section className="mt-8 space-y-4 text-ink/80">
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-blue-deep">1. Monte seu pedido</h2>
          <p className="mt-2 text-sm">
            Navegue pelo cardápio — Especial de Natal, Doces e Salgados — e adicione os itens
            ao carrinho. O carrinho fica salvo no seu dispositivo.
          </p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-blue-deep">2. Envie pelo WhatsApp</h2>
          <p className="mt-2 text-sm">
            Na finalização, escreva seu nome e WhatsApp e envie o pedido. A Flávia confirma
            valores, sabores e disponibilidade na hora.
          </p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-blue-deep">3. Sinal de 50%</h2>
          <p className="mt-2 text-sm">
            Para garantir sua encomenda, pedimos 50% de sinal. O restante é pago no ato da
            retirada ou entrega.
          </p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-blue-deep">4. Retirada</h2>
          <p className="mt-2 text-sm">
            {store.pickupAddress}. No Natal 2026: retirada em 24/12, a partir das 15h.
          </p>
        </div>
      </section>

      <section className="mt-10 rounded-2xl border border-gold/40 bg-gold-soft/40 p-6">
        <h2 className="font-display text-xl font-semibold text-blue-deep">Prazos de encomenda — Natal 2026</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink/80">
          <li>Bolos, tortas, doces e chocolates: até <strong>22/12</strong></li>
          <li>Empadão de frango e marmitas: até <strong>21/12</strong></li>
          <li>Retirada: <strong>24/12, a partir das 15h</strong> — Estrada da Saudade</li>
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap gap-4">
        <Link to="/natal" className="rounded-full bg-blue-deep px-8 py-3 font-bold text-cream transition hover:bg-blue">
          Ver cardápio de Natal
        </Link>
        <a
          href={orderLink('Olá! Vim pelo site da Le Petit e quero fazer uma encomenda.')}
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-blue-deep px-8 py-3 font-bold text-blue-deep transition hover:bg-blue-soft"
        >
          Falar com a Flávia
        </a>
      </div>
    </div>
  )
}
