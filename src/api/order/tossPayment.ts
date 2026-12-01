import axios from 'axios'
import type { OrderSheetData } from './orderSheet'

type TossPaymentsFactory = (clientKey: string) => {
  payment: (options: { customerKey: string }) => {
    requestPayment: (options: {
      method: 'CARD'
      amount: { currency: 'KRW'; value: number }
      orderId: string
      orderName: string
      successUrl: string
      failUrl: string
      customerName?: string
      customerMobilePhone?: string
    }) => Promise<unknown>
  }
}

const clientKey = import.meta.env.VITE_TOSS_PAYMENT_SDK_CLIENT_KEY?.trim()
export const hasTossPaymentKey = /^(test|live)_ck_/.test(clientKey ?? '')

let sdk: Promise<TossPaymentsFactory> | undefined

function loadTossPayments() {
  if (sdk) return sdk

  const browser = window as Window & { TossPayments?: TossPaymentsFactory }
  sdk = new Promise<TossPaymentsFactory>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://js.tosspayments.com/v2/standard'
    script.onload = () => {
      if (browser.TossPayments) resolve(browser.TossPayments)
      else reject(new Error('토스 결제 SDK를 초기화하지 못했어요.'))
    }
    script.onerror = () => reject(new Error('토스 결제 SDK를 불러오지 못했어요.'))
    document.head.append(script)
  }).catch((error: unknown) => {
    sdk = undefined
    throw error
  })
  return sdk
}

export async function requestTossPayment(sheet: OrderSheetData) {
  if (!hasTossPaymentKey || !clientKey || !sheet.customerKey || !sheet.orderNumber) {
    throw new Error('결제에 필요한 주문 정보가 없어요.')
  }

  const { variantId, optionId, variantName } = sheet.orderSheetProductDto
  const tossPayments = await loadTossPayments()
  const payment = tossPayments(clientKey).payment({ customerKey: sheet.customerKey })
  const { data } = await axios.post<{ orderNumber: string; amount: number }>(
    `/api/pay/${variantId}`,
    {
      orderNumber: sheet.orderNumber,
      receiver: sheet.receiver,
      variantId,
      optionId,
      couponId: null,
      usedPoint: sheet.orderSheetPriceDto.pointAmount,
      paymentMethod: 'TOSS',
      installmentMonths: 0,
    },
    { params: { optionId }, timeout: 10000 },
  )

  if (data.orderNumber !== sheet.orderNumber || data.amount !== sheet.orderSheetPriceDto.paymentAmount || !Number.isSafeInteger(data.amount) || data.amount <= 0) {
    throw new Error('주문번호 또는 결제 금액이 달라요. 주문서를 다시 열어 주세요.')
  }

  await payment.requestPayment({
    method: 'CARD',
    amount: { currency: 'KRW', value: data.amount },
    orderId: data.orderNumber,
    orderName: variantName,
    successUrl: `${window.location.origin}/api/toss/pay/success`,
    failUrl: `${window.location.origin}/api/toss/pay/fail`,
    customerName: sheet.receiver.name || undefined,
    customerMobilePhone: sheet.receiver.phone?.replace(/\D/g, '') || undefined,
  })
}
