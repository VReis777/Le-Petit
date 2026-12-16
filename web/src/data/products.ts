export type CategoryId = 'natal' | 'doces' | 'salgados' | (string & {})

export interface Product {
  id: string
  name: string
  description: string
  category: CategoryId
  subcategory?: string
  priceFrom: number
  unit: string
  image?: string
  /** Fotos extras separadas por vírgula (além da principal em `image`). */
  images?: string
  badge?: string
  quoteOnly?: boolean
  /** Último dia para encomendar (YYYY-MM-DD). Natal = 22/12; empadão = 21/12. */
  orderDeadline?: string
  /** null/undefined = sem limite de estoque. */
  stock?: number | null
  /** false = escondido do site (admin). */
  active?: boolean
}

/** Data limite de encomenda do produto (Natal tem prazo padrão de 22/12). */
export function orderDeadlineOf(p: Product): string | undefined {
  return p.orderDeadline ?? (p.category === 'natal' ? '2026-12-22' : undefined)
}

/** true quando já passou do prazo de encomenda do produto. */
export function isOrderExpired(p: Product): boolean {
  const d = orderDeadlineOf(p)
  if (!d) return false
  const [y, m, day] = d.split('-').map(Number)
  return new Date() > new Date(y, m - 1, day, 23, 59, 59)
}

const SABORES_BOLO =
  'Sabores: brigadeiro, chocolate branco, maracujá, dois amores, beijinho, queijo queimado, abacaxi com coco, doce de leite com abacaxi e doce de leite com ameixa.'
const RETIRADA =
  'Retirada na Estrada da Saudade, Petrópolis/RJ.'
const SINAL =
  'Encomendas até 22/12 mediante sinal de 50% — o restante é pago no ato da entrega.'

export const products: Product[] = [
  // ---------- NATAL · BOLOS & TORTAS ----------
  {
    id: 'bolo-natalino-decorado',
    name: 'Bolo de Decoração Natalina',
    description: `Bolo decorado tema de Natal, rende 10 fatias. ${SABORES_BOLO} ${SINAL} Retirada dia 24/12, a partir das 15h, na Estrada da Saudade.`,
    category: 'natal',
    subcategory: 'bolos-tortas',
    priceFrom: 130,
    unit: 'bolo (10 fatias)',
    image: '/img/natal-1.jpg',
    badge: 'Especial Natal',
  },
  {
    id: 'bolo-torta-natal-p',
    name: 'Bolo/Torta de Natal — P',
    description: `Torta ou bolo tamanho P para a sua mesa de Natal. ${SABORES_BOLO} ${SINAL} Retirada dia 24/12 na Estrada da Saudade.`,
    category: 'natal',
    subcategory: 'bolos-tortas',
    priceFrom: 85,
    unit: 'tamanho P',
    image: '/img/natal-5.jpg',
    badge: 'Natal',
  },
  {
    id: 'bolo-torta-natal-m',
    name: 'Bolo/Torta de Natal — M',
    description: `Torta ou bolo tamanho M para a sua mesa de Natal. ${SABORES_BOLO} ${SINAL} Retirada dia 24/12 na Estrada da Saudade.`,
    category: 'natal',
    subcategory: 'bolos-tortas',
    priceFrom: 110,
    unit: 'tamanho M',
    image: '/img/natal-5.jpg',
    badge: 'Natal',
  },
  {
    id: 'bolo-torta-natal-g',
    name: 'Bolo/Torta de Natal — G',
    description: `Torta ou bolo tamanho G para a sua mesa de Natal. ${SABORES_BOLO} ${SINAL} Retirada dia 24/12 na Estrada da Saudade.`,
    category: 'natal',
    subcategory: 'bolos-tortas',
    priceFrom: 160,
    unit: 'tamanho G',
    image: '/img/natal-5.jpg',
    badge: 'Natal',
  },

  // ---------- NATAL · DOCES & MINIATURAS ----------
  {
    id: 'mini-banoffee',
    name: 'Mini Banoffee',
    description: `Mini banoffee — camada de banana, doce de leite e chantilly. ${SINAL} Retirada dia 24/12 na Estrada da Saudade.`,
    category: 'natal',
    subcategory: 'doces',
    priceFrom: 6,
    unit: 'unidade',
    image: '/img/natal-2.jpg',
    badge: 'Especial Natal',
  },
  {
    id: 'mini-tortinha-limao',
    name: 'Mini Tortinha de Limão',
    description: `Mini tortinha com creme de limão. ${SINAL} Retirada dia 24/12 na Estrada da Saudade.`,
    category: 'natal',
    subcategory: 'doces',
    priceFrom: 6,
    unit: 'unidade',
    image: '/img/natal-2.jpg',
    badge: 'Especial Natal',
  },
  {
    id: 'cake-donut-natal',
    name: 'Cake Donut Decorado de Natal',
    description: `Cake donut com decoração temática de Natal. ${SINAL} Retirada dia 24/12 na Estrada da Saudade.`,
    category: 'natal',
    subcategory: 'doces',
    priceFrom: 4,
    unit: 'unidade',
    image: '/img/natal-2.jpg',
    badge: 'Especial Natal',
  },
  {
    id: 'caixa-presenteavel-p',
    name: 'Caixa Presenteável P',
    description: `Adicional de embalagem: caixa presenteável para até 4 unidades de doces. ${RETIRADA}`,
    category: 'natal',
    subcategory: 'doces',
    priceFrom: 7,
    unit: 'caixa (4 un.)',
    image: '/img/natal-2.jpg',
  },
  {
    id: 'caixa-presenteavel-m',
    name: 'Caixa Presenteável M',
    description: `Adicional de embalagem: caixa presenteável para até 10 unidades de doces. ${RETIRADA}`,
    category: 'natal',
    subcategory: 'doces',
    priceFrom: 10,
    unit: 'caixa (10 un.)',
    image: '/img/natal-2.jpg',
  },

  // ---------- NATAL · CHOCOLATES ----------
  {
    id: 'chocolate-recheado-natal',
    name: 'Chocotones de Natal',
    description: `Chocotone — chocolate ao leite com panetone. A partir de R$70. Sabores: chocolate, brigadeiro branco com geleia de morango, maracujá, dois amores e chocolate branco — escolha o seu na observação. ${SINAL} Retirada dia 24/12 na Estrada da Saudade.`,
    category: 'natal',
    subcategory: 'chocolates',
    priceFrom: 70,
    unit: 'unidade',
    image: '/img/natal-3.jpg',
    badge: 'Especial Natal',
  },

  // ---------- NATAL · SALGADOS & MARMITAS ----------
  {
    id: 'empadao-marmita',
    name: 'Empadão de Frango com Requeijão — Marmita',
    description: `Empadão de frango com requeijão em marmita individual. Encomendas até 21/12. ${RETIRADA} Retirada dia 24/12.`,
    category: 'natal',
    subcategory: 'salgados',
    priceFrom: 13,
    unit: 'marmita individual',
    image: '/img/natal-4.jpg',
    badge: 'Encomenda até 21/12',
    orderDeadline: '2026-12-21',
  },
  {
    id: 'empadao-3',
    name: 'Empadão de Frango com Requeijão — 3 porções',
    description: `Empadão de frango com requeijão, 3 porções. Encomendas até 21/12. ${RETIRADA}`,
    category: 'natal',
    subcategory: 'salgados',
    priceFrom: 23,
    unit: '3 porções',
    image: '/img/natal-4.jpg',
    badge: 'Encomenda até 21/12',
    orderDeadline: '2026-12-21',
  },
  {
    id: 'empadao-6',
    name: 'Empadão de Frango com Requeijão — 6 porções',
    description: `Empadão de frango com requeijão, 6 porções. Encomendas até 21/12. ${RETIRADA}`,
    category: 'natal',
    subcategory: 'salgados',
    priceFrom: 45,
    unit: '6 porções',
    image: '/img/natal-4.jpg',
    badge: 'Encomenda até 21/12',
    orderDeadline: '2026-12-21',
  },
  {
    id: 'empadao-10',
    name: 'Empadão de Frango com Requeijão — 10 porções',
    description: `Empadão de frango com requeijão, 10 porções. Encomendas até 21/12. ${RETIRADA}`,
    category: 'natal',
    subcategory: 'salgados',
    priceFrom: 75,
    unit: '10 porções',
    image: '/img/natal-4.jpg',
    badge: 'Encomenda até 21/12',
    orderDeadline: '2026-12-21',
  },
  {
    id: 'empadao-15',
    name: 'Empadão de Frango com Requeijão — 15 porções',
    description: `Empadão de frango com requeijão, 15 porções. Encomendas até 21/12. ${RETIRADA}`,
    category: 'natal',
    subcategory: 'salgados',
    priceFrom: 120,
    unit: '15 porções',
    image: '/img/natal-4.jpg',
    badge: 'Encomenda até 21/12',
    orderDeadline: '2026-12-21',
  },
]

export const formatBRL = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const getProduct = (id: string) => products.find((p) => p.id === id)
export const productsByCategory = (cat: string) => products.filter((p) => p.category === cat)
export const productsBySubcategory = (cat: string, sub?: string) =>
  sub ? products.filter((p) => p.category === cat && p.subcategory === sub) : productsByCategory(cat)
