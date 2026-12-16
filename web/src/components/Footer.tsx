import { store } from '../data/site'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-ink/10 bg-blue-deep text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <img src="/img/logo-dourado.png" alt="Le Petit" className="h-12 w-12 rounded-xl bg-white object-contain p-1" />
            <p className="font-display text-2xl font-semibold text-gold">Le Petit</p>
          </div>
          <p className="mt-3 max-w-xs text-sm text-cream/70">
            Doces e salgados artesanais feitos com carinho em Petrópolis.
            Encomende pelo site ou pelo Instagram e retire na Estrada da Saudade.
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold uppercase tracking-wider text-gold">Encomendas</p>
          <ul className="space-y-2 text-cream/80">
            <li>Retirada: Estrada da Saudade, Petrópolis/RJ</li>
            <li>Instagram: <a href={store.instagram} target="_blank" rel="noreferrer" className="text-gold hover:underline">@lepetit1510</a></li>
            <li>E-mail: <a href={`mailto:${store.email}`} className="text-gold hover:underline">{store.email}</a></li>
            <li>Sinal de 50% para garantir seu pedido</li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold uppercase tracking-wider text-gold">Especial de Natal 2026</p>
          <ul className="space-y-2 text-cream/80">
            <li>Encomendas até 22/12 (salgados até 21/12)</li>
            <li>Retirada em 24/12, a partir das 15h</li>
            <li>Caixas presenteáveis disponíveis</li>
          </ul>
        </div>
      </div>
      <div className="relative overflow-hidden border-t border-cream/10 py-4">
        <img
          src="/img/logo-victor.png"
          alt=""
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 opacity-[0.07]"
        />
        <p className="relative text-center text-xs text-cream/50">
          © {new Date().getFullYear()} Le Petit — Todos os direitos reservados.
          <span className="mx-2 text-cream/20">|</span>
          Site projetado por <span className="font-semibold text-gold/70">Victor Hugo Tavares</span>
        </p>
      </div>
    </footer>
  )
}
