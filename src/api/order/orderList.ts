import { api } from '../../api'

export interface CustomerOrder {
  orderId: number
  orderNumber: string
  orderStatus: string
  productName: string | null
  size: string | null
  imageUrl: string | null
  paymentKey: string | null
  paymentStatus: string | null
  deliveryStatus: string | null
  orderedAt: string
  cancelRequestAvailable: boolean
}

export async function fetchCustomerOrders(signal: AbortSignal) {
  const { data } = await api.get<CustomerOrder[]>('/api/order/list', { signal })
  if (!Array.isArray(data)) throw new Error('Invalid order list response')
  return data
}
