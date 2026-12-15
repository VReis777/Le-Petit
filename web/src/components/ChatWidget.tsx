import { useState } from 'react'
import { orderLink } from '../data/site'

interface Msg {
  role: 'user' | 'bot'
  text: string
  options?: { label: string; next: string }[]
  link?: { label: string; url: string }
}

interface Node {
  text: string
  options?: { label: string; next: string }[]
  link?: { label: string; url: string }
}

/**
 * Assistente virtual da Le Petit — menu scriptado que resolve as dúvidas
 * mais comuns de encomenda e direciona o resto para a Flávia no WhatsApp.
 */
const tree: Record<string, Node> = {
  start: {
    text: 'Olá! 👋 Sou a assistente virtual da Le Petit. Como posso ajudar?',
    options: [
      { label: '🎄 Cardápio de Natal', next: 'natal' },
      { label: '🍰 Doces', next: 'doces' },
      { label: '🥟 Salgados & Marmitas', next: 'salgados' },
      { label: '📦 Prazos e retirada', next: 'prazos' },
      { label: '💰 Pagamento e sinal', next: 'pagamento' },
      { label: '👩‍🍳 Falar com a Flávia', next: 'humano' },
    ],
  },
  natal: {
    text: '🎄 Nosso Especial de Natal tem: bolo de decoração natalina (10 fatias, R$130), bolos/tortas P, M e G (R$85 a R$160), mini banoffee e mini tortinha de limão (R$6), cake donut natalino (R$4), chocotones de Natal a partir de R$70 (chocolate + panetone) e o empadão de frango com requeijão em várias porções (R$13 a R$120).\n\nEncomendas até 22/12 (salgados até 21/12), sinal de 50% e retirada em 24/12 a partir das 15h na Estrada da Saudade.',
    options: [
      { label: 'Ver cardápio completo', next: 'link-natal' },
      { label: 'Fazer encomenda', next: 'humano' },
      { label: '← Voltar', next: 'start' },
    ],
  },
  'link-natal': {
    text: 'Perfeito! Clique abaixo para ver todo o cardápio de Natal com fotos e preços:',
    link: { label: '🎄 Abrir cardápio de Natal', url: '/natal' },
  },
  doces: {
    text: '🍰 Trabalhamos com doces finos e sobremesas artesanais — bolos, tortas, bem-casados, tortinhas e muito mais. O cardápio completo de doces está sendo atualizado no site; para encomendar, a Flávia passa a tabela certinha pelo WhatsApp!',
    link: { label: '📲 Pedir cardápio de doces', url: orderLink('Olá! Vim pelo site da Le Petit e quero o cardápio de doces.') },
  },
  salgados: {
    text: '🥟 Nossos salgados são feitos na hora, com ingredientes frescos. O destaque é o empadão de frango com requeijão — de marmita individual a 15 porções, perfeito para a ceia de Natal. Para outros salgados e encomendas fora do Natal, chame a Flávia!',
    link: { label: '📲 Encomendar salgados', url: orderLink('Olá! Vim pelo site da Le Petit e quero encomendar salgados.') },
  },
  prazos: {
    text: '📦 Prazos de Natal 2026:\n• Bolos, tortas, doces e chocolates: até 22/12\n• Empadão de frango e marmitas: até 21/12\n• Retirada: 24/12, a partir das 15h\n📍 Local: Estrada da Saudade, Petrópolis/RJ\n\nEncomendas fora do Natal dependem da agenda da Flávia — pergunte direto!',
    options: [
      { label: 'Falar com a Flávia', next: 'humano' },
      { label: '← Voltar', next: 'start' },
    ],
  },
  pagamento: {
    text: '💰 Pedimos sinal de 50% para garantir sua encomenda — o restante é pago no ato da retirada ou entrega. O pagamento é combinado direto com a Flávia pelo WhatsApp (Pix, dinheiro ou cartão, conforme combinado).',
    options: [
      { label: 'Falar com a Flávia', next: 'humano' },
      { label: '← Voltar', next: 'start' },
    ],
  },
  humano: {
    text: 'Claro! Vou te levar direto para a Flávia no WhatsApp — ela responde rapidinho e passa todos os detalhes da encomenda.',
    link: { label: '📲 Chamar a Flávia', url: orderLink('Olá! Vim pelo site da Le Petit e preciso de ajuda com uma encomenda.') },
    options: [{ label: '← Voltar', next: 'start' }],
  },
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')

  const openChat = () => {
    setOpen(true)
    if (msgs.length === 0) {
      const n = tree.start
      setMsgs([{ role: 'bot', text: n.text, options: n.options }])
    }
  }

  const go = (key: string, userText?: string) => {
    if (userText) setMsgs((m) => [...m, { role: 'user', text: userText }])
    const n = tree[key]
    setMsgs((m) => [...m, { role: 'bot', text: n.text, options: n.options, link: n.link } as Msg])
  }

  const send = (text: string) => {
    const t = text.trim()
    if (!t) return
    go('humano', t)
  }

  return (
    <>
      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex h-[30rem] w-[22rem] flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-2xl sm:right-6">
          <div className="flex items-center justify-between bg-blue-deep px-4 py-3 text-cream">
            <div>
              <p className="text-sm font-bold">Le Petit Assistente</p>
              <p className="text-[11px] text-cream/60">Online agora • resposta instantânea</p>
            </div>
            <button onClick={() => setOpen(false)} className="text-cream/70 hover:text-cream" aria-label="Fechar">✕</button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-cream p-3">
            {msgs.map((m, i) => (
              <div key={i} className={`space-y-2 ${m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}`}>
                <div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm ${m.role === 'user' ? 'bg-blue text-cream' : 'bg-white text-ink shadow-sm'}`}>
                  {m.text}
                  {m.link && (
                    m.link.url.startsWith('/') ? (
                      <a href={m.link.url} className="mt-2 block rounded-full bg-gold px-3 py-1.5 text-center text-xs font-bold text-blue-deep">
                        {m.link.label}
                      </a>
                    ) : (
                      <a href={m.link.url} target="_blank" rel="noreferrer" className="mt-2 block rounded-full bg-[#25D366] px-3 py-1.5 text-center text-xs font-bold text-white">
                        {m.link.label}
                      </a>
                    )
                  )}
                  {m.role === 'bot' && m.options && (
                    <div className="mt-2 space-y-1">
                      {m.options.map((o) => (
                        <button
                          key={o.next}
                          onClick={() => go(o.next, o.label)}
                          className="block w-full rounded-lg border border-blue/25 px-3 py-1.5 text-left text-xs text-blue hover:bg-blue-soft"
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-ink/10 bg-white p-2">
            <form
              onSubmit={(e) => { e.preventDefault(); send(input); setInput('') }}
              className="flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ou escreva sua dúvida..."
                className="flex-1 rounded-full border border-ink/15 px-3 py-2 text-sm outline-none focus:border-blue"
              />
              <button className="rounded-full bg-blue-deep px-4 py-2 text-sm font-semibold text-cream hover:bg-blue">Enviar</button>
            </form>
            <p className="mt-1 text-center text-[10px] text-ink/40">
              Assistente virtual • dúvidas vão direto para a Flávia
            </p>
          </div>
        </div>
      )}

      <button
        onClick={() => (open ? setOpen(false) : openChat())}
        className="fixed bottom-4 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-gold text-2xl shadow-lg transition hover:scale-105"
        aria-label="Abrir chat"
      >
        💬
      </button>
    </>
  )
}
