import { isAxiosError } from 'axios'
import { api } from '../../api'
import { preparePayment } from './payment'
import type { OrderSheetData } from './orderSheet'

interface WidgetView {
  destroy: () => void | Promise<void>
}

export interface TossWidgets {
  setAmount: (amount: { currency: 'KRW'; value: number }) => Promise<unknown>
  renderPaymentMethods: (options: { selector: string }) => Promise<WidgetView>
  renderAgreement: (options: { selector: string; variantKey?: string }) => Promise<WidgetView>
  requestPayment: (options: {
    orderId: string
    orderName: string
    successUrl: string
    failUrl: string
    customerName?: string
    customerMobilePhone?: string
  }) => Promise<unknown>
}

type TossPaymentsFactory = (clientKey: string) => {
  widgets: (options: { customerKey: string }) => TossWidgets
  payment: (options: { customerKey: string }) => {
    requestBillingAuth: (options: {
      method: 'CARD'
      successUrl: string
      failUrl: string
      customerName?: string
      customerEmail?: string
    }) => Promise<unknown>
  }
}

const billingKey = import.meta.env.VITE_TOSS_PAYMENT_SDK_CLIENT_KEY?.trim()
export const hasTossBillingKey = /^(test|live)_ck_/.test(billingKey ?? '')

const widgetKey = import.meta.env.VITE_TOSS_WIDGET_SDK_CLIENT_KEY?.trim()
export const hasTossWidgetKey = /^(test|live)_gck_/.test(widgetKey ?? '')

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
    script.onerror = () => {
      script.remove()
      reject(new Error('토스 결제 SDK를 불러오지 못했어요.'))
    }
    document.head.append(script)
  }).catch((error: unknown) => {
    sdk = undefined
    throw error
  })
  return sdk
}

export async function createTossWidgets(customerKey: string, amount: number) {
  if (!hasTossWidgetKey || !widgetKey || !customerKey) {
    throw new Error('토스 위젯 키 또는 고객 정보가 없어요.')
  }

  const tossPayments = await loadTossPayments()
  const widgets = tossPayments(widgetKey).widgets({ customerKey })
  await widgets.setAmount({ currency: 'KRW', value: amount })
  return widgets
}

type TossPaymentResult = { status: 'requested' | 'closed' } | { status: 'close-unconfirmed'; httpStatus?: number }

export async function requestTossPayment(sheet: OrderSheetData, widgets: TossWidgets): Promise<TossPaymentResult> {
  const { variantName } = sheet.orderSheetProductDto
  // 결제하기 버튼 클릭시 -> 결제 상품 데이터 요청 API -> 결제 하기 위한 준비 -> 결제 요청
  const prepared = await preparePayment(sheet, { paymentMethod: 'TOSS' })
  const failUrl = `${window.location.origin}/api/toss/pay/fail`
  if (import.meta.env.DEV) console.info('[주문서] 토스 SDK failUrl', failUrl)

  try {
    await widgets.requestPayment({
      orderId: prepared.orderNumber,
      orderName: variantName,
      successUrl: `${window.location.origin}/api/toss/pay/success?checkout=true`,
      failUrl,
      customerName: sheet.receiver.name || undefined,
      customerMobilePhone: sheet.receiver.phone?.replace(/\D/g, '') || undefined,
    })
    return { status: 'requested' }
  } catch (error) {
    const code = typeof error === 'object' && error !== null && 'code' in error &&
      typeof error.code === 'string' && /^[A-Z0-9_]{1,80}$/.test(error.code) ? error.code : null
    if (code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED') {
      const message = '결제창에서 결제가 취소됐어요.'
      const sdkMessage = typeof error === 'object' && error !== null && 'message' in error &&
        typeof error.message === 'string' ? error.message.trim() : ''
      try {
        const response = await api.get('/api/toss/pay/close', {
          params: { orderId: prepared.orderNumber, code, message: sdkMessage || message },
          headers: { 'Cache-Control': 'no-cache' },
          validateStatus: (status) => status === 204 || status === 401 || status === 404 || status === 409,
        })
        return response.status === 204 ? { status: 'closed' } : { status: 'close-unconfirmed', httpStatus: response.status }
      } catch (closeError) {
        return {
          status: 'close-unconfirmed',
          httpStatus: isAxiosError(closeError) ? closeError.response?.status : undefined,
        }
      }
    }

    throw new Error(`토스 결제창에서 요청을 완료하지 못했어요. (${code ?? 'SDK 오류 코드 없음'})`)
  }
}


export async function requestCardRegistration(sheet: OrderSheetData) {
  if (!billingKey || !hasTossBillingKey || !sheet.customerKey) {
    throw new Error('카드 등록에 필요한 토스 클라이언트 키 또는 고객 정보가 없어요.')
  }
  const { variantId, optionId } = sheet.orderSheetProductDto
  const callback = new URL(`/checkout/${variantId}`, window.location.origin)
  callback.searchParams.set('optionId', String(optionId))
  const tossPayments = await loadTossPayments()
  const payment = tossPayments(billingKey).payment({ customerKey: sheet.customerKey })

  callback.searchParams.set('cardRegistration', 'success')
  const successUrl = callback.href
  callback.searchParams.set('cardRegistration', 'fail')
  await payment.requestBillingAuth({
    method: 'CARD',
    successUrl,
    failUrl: callback.href,
    customerName: sheet.receiver.name || undefined,
    customerEmail: sheet.receiver.email || undefined,
  })
}
