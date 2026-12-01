import axios from 'axios'

export interface OrderSheetData {
  receiver: {
    name: string | null
    phone: string | null
    zipCode: string | null
    address: string | null
    addressDetail: string | null
    receiverMethod: string | null
    deliveryRequestMessage: string | null
  }
  orderSheetProductDto: {
    variantId: number
    optionId: number
    variantName: string
    size: string
    productPrice: number
  }
  orderSheetPriceDto: {
    productTotalPrice: number
    deliveryPrice: number
    couponAmount: number
    pointAmount: number
    paymentAmount: number
  }
  orderNumber: string
  customerKey: string
}

export async function fetchOrderSheet(variantId: string, optionId: string, signal: AbortSignal) {
  const { data, headers } = await axios.get<OrderSheetData>(`/api/order/sheet/${variantId}`, {
    params: { optionId },
    headers: { Accept: 'application/json' },
    signal,
    timeout: 10000,
  })
  if (String(headers['content-type']).includes('text/html')) return null
  if (
    !data?.receiver || !data.orderSheetPriceDto ||
    String(data.orderSheetProductDto?.variantId) !== variantId ||
    String(data.orderSheetProductDto?.optionId) !== optionId
  ) throw new Error('Invalid order sheet response')

  return data
}
