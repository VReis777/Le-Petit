export interface MenuItem {
  label: string
  to: string
  children?: { label: string; to: string }[]
}

/** Menu lateral — cada item aponta para uma página própria. */
export const menu: MenuItem[] = [
  { label: 'Início', to: '/' },
  {
    label: 'Especial de Natal',
    to: '/natal',
    children: [
      { label: 'Bolos & Tortas', to: '/natal/bolos-tortas' },
      { label: 'Doces & Miniaturas', to: '/natal/doces' },
      { label: 'Chocotones', to: '/natal/chocolates' },
      { label: 'Salgados & Marmitas', to: '/natal/salgados' },
    ],
  },
  { label: 'Doces', to: '/doces' },
  { label: 'Salgados', to: '/salgados' },
  { label: 'Como encomendar', to: '/como-encomendar' },
  { label: 'Meus pedidos', to: '/pedidos' },
]

export const store = {
  name: 'Le Petit',
  tagline: 'Doces & salgados artesanais',
  city: 'Petrópolis · RJ',
  instagram: 'https://www.instagram.com/lepetit1510/',
  // TODO: preencher o WhatsApp da Flávia quando ela passar o número.
  // Enquanto vazio, os botões de pedido caem no Instagram.
  whatsapp: '',
  pickupAddress: 'Estrada da Saudade, Petrópolis/RJ',
}

/** Monta link de pedido: WhatsApp se houver número, senão Instagram. */
export function orderLink(message: string): string {
  if (store.whatsapp) {
    return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`
  }
  return store.instagram
}
