import { api } from '../../api'
import type { OrderSheetData } from './orderSheet'

type PaymentMethod = { paymentMethod: 'TOSS' } | { paymentMethod: 'SAVED_CARD'; savedCardId: number }

interface PreparedPayment {
  orderNumber: string
  amount: number
  paymentId: number
  attemptId: number
  paymentMethod: PaymentMethod['paymentMethod']
  savedCardId: number | null
}

export async function preparePayment(sheet: OrderSheetData, method: PaymentMethod) {
  const { variantId, optionId } = sheet.orderSheetProductDto
  const { data } = await api.post<PreparedPayment>(`/api/pay/${variantId}`, {
    orderNumber: sheet.orderNumber,
    receiver: sheet.receiver,
    variantId,
    optionId,
    couponId: null,
    usedPoint: sheet.orderSheetPriceDto.pointAmount,
    installmentMonths: 0,
    ...method,
  }, { params: { optionId } })

  if (
    data.orderNumber !== sheet.orderNumber ||
    data.amount !== sheet.orderSheetPriceDto.paymentAmount ||
    !Number.isSafeInteger(data.amount) || data.amount <= 0 ||
    data.paymentMethod !== method.paymentMethod
  ) {
    throw new Error('결제 준비 정보가 현재 주문서와 일치하지 않아요. 주문서를 다시 열어 주세요.')
  }
  return data
}

export async function payWithSavedCard(sheet: OrderSheetData, savedCardId: number) {
  const prepared = await preparePayment(sheet, { paymentMethod: 'SAVED_CARD', savedCardId })
  if (
    prepared.savedCardId !== savedCardId ||
    !Number.isSafeInteger(prepared.paymentId) || prepared.paymentId <= 0 ||
    !Number.isSafeInteger(prepared.attemptId) || prepared.attemptId <= 0
  ) {
    throw new Error('선택한 카드의 결제 준비 정보를 확인하지 못했어요.')
  }

  try {
    const { data } = await api.post<{
      orderNumber: string
      paymentId: number
      paymentStatus: string
      totalAmount: number
    }>('/api/pay/cardBilling', {
      orderNumber: prepared.orderNumber,
      paymentId: prepared.paymentId,
      paymentAttemptId: prepared.attemptId,
      savedCardId,
      savedAccountId: null,
    })

    if (data.paymentStatus === 'PAID' && data.orderNumber === prepared.orderNumber &&
        data.paymentId === prepared.paymentId && data.totalAmount === prepared.amount) {
      return 'paid'
    }
  } catch {
    // A transport or server error can arrive after approval.
  }
  return 'unconfirmed'
}

export interface PaymentResultItem {
  orderItemId: number
  productName: string
  brandName: string
  size: string | null
  quantity: number
  totalPrice: number
  imageUrl: string | null
}

export interface PaymentResult {
  orderNumber: string
  paymentStatus: string
  paymentMethod: string
  amount: number
  paidAt: string | null
  items?: PaymentResultItem[]
}

export async function fetchPaymentResult(orderNumber: string, signal: AbortSignal) {
  const { data } = await api.get<PaymentResult>(`/api/pay/result/${encodeURIComponent(orderNumber)}`, { signal })
  if (data?.orderNumber !== orderNumber || typeof data.paymentStatus !== 'string' ||
      !Number.isSafeInteger(data.amount)) {
    throw new Error('Invalid payment result response')
  }
  return data
}
