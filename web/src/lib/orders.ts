import type { Product } from '../data/products'

/** Status iguais aos do backend (Order.Status). */
export type OrderStatus =
  | 'RECEBIDO'
  | 'SINAL_CONFIRMADO'
  | 'EM_PRODUCAO'
  | 'PRONTO_RETIRADA'
  | 'ENTREGUE'
  | 'CANCELADO'
  | 'enviado' // fallback offline

export interface OrderItem {
  productId: string
  name: string
  qty: number
  unitPrice: number
  note?: string
}

export interface Order {
  code: string
  createdAt: string
  customerName: string
  customerPhone: string
  items: OrderItem[]
  total: number
  status: OrderStatus
}

export const STATUS_FLOW: { id: OrderStatus; label: string; hint: string }[] = [
  { id: 'RECEBIDO', label: 'Pedido enviado', hint: 'Aguardando a Flávia confirmar' },
  { id: 'SINAL_CONFIRMADO', label: 'Sinal confirmado', hint: '50% pago via Pix' },
  { id: 'EM_PRODUCAO', label: 'Em produção', hint: 'Flávia está preparando' },
  { id: 'PRONTO_RETIRADA', label: 'Pronto p/ retirada', hint: 'Retire em 24/12 a partir das 15h' },
  { id: 'ENTREGUE', label: 'Entregue', hint: 'Bom apetite!' },
]

/** Mapeia status do backend para o fluxo visual. */
export function normalizeStatus(s: string): OrderStatus {
  const map: Record<string, OrderStatus> = {
    RECEBIDO: 'RECEBIDO',
    SINAL_CONFIRMADO: 'SINAL_CONFIRMADO',
    EM_PRODUCAO: 'EM_PRODUCAO',
    PRONTO_RETIRADA: 'PRONTO_RETIRADA',
    ENTREGUE: 'ENTREGUE',
    CANCELADO: 'CANCELADO',
    enviado: 'enviado',
    'sinal-confirmado': 'SINAL_CONFIRMADO',
    'em-producao': 'EM_PRODUCAO',
    pronto: 'PRONTO_RETIRADA',
    entregue: 'ENTREGUE',
  }
  return map[s] ?? 'RECEBIDO'
}

const KEY = 'lepetit_orders'

export function loadOrders(): Order[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Order[]
  } catch {
    return []
  }
}

function saveOrders(orders: Order[]) {
  localStorage.setItem(KEY, JSON.stringify(orders))
}

export function createOrder(input: {
  customerName: string
  customerPhone: string
  customerEmail?: string
  items: { product: Product; qty: number; note?: string }[]
  total: number
}): Order {
  const order: Order = {
    code: `LP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    items: input.items.map((it) => ({
      productId: it.product.id,
      name: it.product.name,
      qty: it.qty,
      unitPrice: it.product.priceFrom,
      note: it.note,
    })),
    total: input.total,
    status: 'RECEBIDO',
  }
  saveOrders([order, ...loadOrders()])
  return order
}

/** Atualiza o status de um pedido salvo localmente. */
export function updateLocalStatus(code: string, status: OrderStatus) {
  const orders = loadOrders().map((o) => (o.code === code ? { ...o, status } : o))
  saveOrders(orders)
}

export function getOrder(code: string): Order | undefined {
  return loadOrders().find((o) => o.code.toUpperCase() === code.toUpperCase())
}

export function statusIndex(status: OrderStatus): number {
  if (status === 'CANCELADO') return -1
  if (status === 'enviado') return 0
  return STATUS_FLOW.findIndex((s) => s.id === status)
}
