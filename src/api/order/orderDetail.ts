import { api } from '../../api'

export interface CustomerOrderDetail {
  orderId: number
  orderNumber: string
  orderStatus: string
  orderedAt: string
  reviewWriteAvailable: boolean
  outboundStatus: string | null
  product: {
    orderItemId: number | null
    variantId: number | null
    optionId: number | null
    productName: string | null
    brandName: string | null
    size: string | null
    imageUrl: string | null
    quantity: number | null
    productAmount: number | null
  }
  delivery: {
    status: string
    recipientName: string
    recipientPhone: string
    zipCode: string
    address: string
    addressDetail: string
    receiverMethod: string | null
    deliveryRequestMessage: string | null
    company: string
    trackingNumber: string | null
    shippedAt: string | null
    deliveredAt: string | null
  } | null
  payment: {
    paymentKey: string | null
    status: string
    method: string | null
    methodLabel: string | null
    cardCompany: string | null
    installmentMonths: number | null
    amount: number | null
    paidAt: string | null
  } | null
}

export async function fetchCustomerOrderDetail(orderNumber: string, signal: AbortSignal) {
  const { data } = await api.get<CustomerOrderDetail>(
    `/api/order/${encodeURIComponent(orderNumber)}`, { signal },
  )
  return data
}
