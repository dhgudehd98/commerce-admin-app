import { isAxiosError } from 'axios'
import { useEffect, useId, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { payWithSavedCard } from '../../api/order/payment'
import { fetchOrderSheet, type OrderSheetData } from '../../api/order/orderSheet'
import { createTossWidgets, hasTossWidgetKey, requestTossPayment, type TossWidgets } from '../../api/order/tossPayment'
import { useAuthStore } from '../../api/store/authStore'
import { fetchProductDetail, type ProductDetail } from '../../api/product/detail'
import '../home/HomePage.css'
import StorefrontSession from '../auth/StorefrontSession'
import SavedCardOptions from './SavedCardOptions'
import './OrderSheetPage.css'

const currency = new Intl.NumberFormat('ko-KR')
const won = (price: number) => `${currency.format(price)}원`

const methods = [
  ['SAVED_ACCOUNT', '계좌 간편결제'],
  ['SAVED_CARD', '카드 간편결제'],
  ['TOSS', '일반 결제 (일시불·할부)'],
]

function OrderSheet({ variantId, optionId }: { variantId: string; optionId: string }) {
  const navigate = useNavigate()
  const methodsId = useId()
  const agreementId = useId()
  const [widgets, setWidgets] = useState<TossWidgets | null>(null)
  const [widgetError, setWidgetError] = useState('')
  const [widgetAttempt, setWidgetAttempt] = useState(0)
  const [params] = useSearchParams()
  const [paymentMethod, setPaymentMethod] = useState(() => params.has('cardRegistration') ? 'SAVED_CARD' : 'TOSS')
  const [showWidgets, setShowWidgets] = useState(() => !params.has('cardRegistration'))
  const [savedCardId, setSavedCardId] = useState<number | null>(null)
  const [cardResult, setCardResult] = useState(false)
  const [paymentPending, setPaymentPending] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [closeWarning, setCloseWarning] = useState('')
  const [refreshRequired, setRefreshRequired] = useState(false)
  const [paymentNotice, setPaymentNotice] = useState('')
  const [sheet, setSheet] = useState<OrderSheetData | null>(null)
  const [error, setError] = useState('')
  const [detail, setDetail] = useState<ProductDetail | null>(null)
  const [imageFailed, setImageFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchOrderSheet(variantId, optionId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setSheet(result)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = isAxiosError<{ message?: string }>(error) ? error.response?.data?.message : undefined
        setError(message || '주문서 데이터를 불러오지 못했어요.')
      })

    fetchProductDetail(variantId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setDetail(result)
      })
      .catch(() => undefined)

    return () => controller.abort()
  }, [variantId, optionId, attempt])

  const widgetCustomerKey = sheet?.customerKey
  const widgetAmount = sheet?.orderSheetPriceDto.paymentAmount

  useEffect(() => {
    if (!showWidgets || !widgetCustomerKey || widgetAmount === undefined || !hasTossWidgetKey) return

    let active = true
    const cleanups: (() => void | Promise<void>)[] = []
    async function mountWidgets(customerKey: string, amount: number) {
      const instance = await createTossWidgets(customerKey, amount)
      if (!active) return
      const paymentMethods = await instance.renderPaymentMethods({ selector: `#${CSS.escape(methodsId)}` })
      if (!active) {
        await paymentMethods.destroy()
        return
      }
      cleanups.push(() => paymentMethods.destroy())
      const agreement = await instance.renderAgreement({
        selector: `#${CSS.escape(agreementId)}`,
        variantKey: 'AGREEMENT',
      })
      if (!active) {
        await agreement.destroy()
        return
      }
      cleanups.push(() => agreement.destroy())
      setWidgets(instance)
    }

    void mountWidgets(widgetCustomerKey, widgetAmount).catch(() => {
      if (active) setWidgetError('토스 결제 위젯을 불러오지 못했어요.')
    })

    return () => {
      active = false
      for (const destroy of cleanups) void Promise.resolve().then(destroy).catch(() => undefined)
    }
  }, [widgetCustomerKey, widgetAmount, methodsId, agreementId, widgetAttempt, showWidgets])

  async function renewOrderSheet(previous: OrderSheetData) {
    try {
      const next = await fetchOrderSheet(variantId, optionId, AbortSignal.timeout(10000))
      if (!next.orderNumber || next.orderNumber === previous.orderNumber || next.customerKey !== previous.customerKey) {
        throw new Error('새 주문번호를 확인하지 못했어요.')
      }

      if (next.orderSheetPriceDto.paymentAmount !== previous.orderSheetPriceDto.paymentAmount) {
        setWidgets(null)
        setWidgetError('')
      }
      setSheet({ ...next, receiver: previous.receiver })
      setRefreshRequired(false)
      setPaymentNotice('결제창을 닫았어요. 새 주문번호로 다시 결제할 수 있어요.')
    } catch {
      setPaymentError('결제 중단은 확인했지만 새 주문서를 불러오지 못했어요.')
    }
  }

  async function handlePayment() {
    if (!sheet || paymentPending || cardResult || closeWarning || refreshRequired) return
    if (paymentMethod === 'TOSS' ? !widgets : paymentMethod !== 'SAVED_CARD' || !savedCardId) return
    setPaymentPending(true)
    setPaymentError('')
    setPaymentNotice('')

    try {
      if (paymentMethod === 'SAVED_CARD' && savedCardId) {
        const result = await payWithSavedCard(sheet, savedCardId)
        if (result === 'paid') {
          navigate(`/order/complete/${encodeURIComponent(sheet.orderNumber)}`, { replace: true })
        } else {
          setCardResult(true)
        }
      } else if (widgets) {
        const result = await requestTossPayment(sheet, widgets)
        if (result.status === 'closed') {
          setRefreshRequired(true)
          await renewOrderSheet(sheet)
        } else if (result.status === 'close-unconfirmed') {
          const status = result.httpStatus
          const reason = status === 401 ? '로그인 상태를 확인해 주세요.'
            : status === 404 ? '로그인 상태와 주문번호를 확인해 주세요.'
            : '기존 주문의 결제 결과를 확인해 주세요.'
          setCloseWarning(`결제 중단을 확인하지 못했어요. ${reason} 주문번호 ${sheet.orderNumber}`)
        }
      }
    } catch (error) {
      const backendMessage = isAxiosError<{ message?: string }>(error) ? error.response?.data?.message : undefined
      setPaymentError(backendMessage || (error instanceof Error ? error.message : '결제 요청에 실패했어요.'))
    } finally {
      setPaymentPending(false)
    }
  }

  if (error) return (
    <div className="order-card">
      <p role="alert">{error}</p>
      <button type="button" onClick={() => {
        setError('')
        setAttempt((value) => value + 1)
      }}>다시 시도</button>
    </div>
  )
  if (!sheet) return <p role="status">주문서를 불러오는 중이에요.</p>

  const { receiver, orderSheetProductDto: product, orderSheetPriceDto: prices } = sheet
  const images = detail?.images ?? []
  const image = (images.find(({ imageType }) => imageType === 'THUMBNAIL') ?? images[0])?.imageUrl
  const address = [receiver.zipCode && `[${receiver.zipCode}]`, receiver.address, receiver.addressDetail].filter(Boolean).join(' ')
  const request = receiver.deliveryRequestMessage?.trim() || (
    receiver.receiverMethod === 'DOOR' ? '문 앞에 놓아주세요' : '배송 요청사항 없음'
  )
  const paymentAvailable = !!sheet.orderNumber && !cardResult && !closeWarning && !refreshRequired && (
    paymentMethod === 'SAVED_CARD' ? !!savedCardId :
      paymentMethod === 'TOSS' && !!(sheet.customerKey && widgets)
  )
  const paymentStatus = cardResult
      ? `승인 여부를 확인하지 못했어요. 다시 결제하기 전에 주문번호 ${sheet.orderNumber}로 결제 내역을 확인해 주세요.`
      : !sheet.orderNumber
        ? '결제에 필요한 주문 정보가 없어요.'
        : paymentMethod === 'SAVED_CARD'
          ? (savedCardId ? '' : '결제할 저장 카드를 선택해 주세요.')
          : !sheet.customerKey || !hasTossWidgetKey
            ? '토스 결제 위젯 설정을 확인해 주세요.'
            : widgetError || (!widgets ? '토스 결제수단과 약관을 불러오는 중이에요.' : '')

  return (
    <div className="order-layout">
      <div className="order-sections">
        <section className="order-card" aria-labelledby="order-address">
          <h2 id="order-address">배송 주소</h2>
          <dl className="order-lines order-address">
            <div><dt>받는 분</dt><dd>{receiver.name || '미등록'}</dd></div>
            <div><dt>연락처</dt><dd>{receiver.phone || '미등록'}</dd></div>
            <div><dt>주소</dt><dd>{address || '미등록'}</dd></div>
            <div><dt>배송 요청사항</dt><dd>{request}</dd></div>
          </dl>
        </section>

        <section className="order-card" aria-labelledby="order-product">
          <div className="order-section-heading">
            <h2 id="order-product">주문 상품</h2>
            <span>총 1건</span>
          </div>
          <div className="order-product">
            <div className="order-image">
              {image && !imageFailed
                ? <img src={image} alt="" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />
                : <span>이미지 없음</span>}
            </div>
            <div>
              <h3>{product.variantName}</h3>
              <p className="order-size">{product.size} 사이즈</p>
            </div>
            <strong>{won(product.productPrice)}</strong>
          </div>
        </section>

        <section className="order-card" aria-labelledby="order-discount">
          <h2 id="order-discount">할인 및 포인트</h2>
          <dl className="order-lines">
            <div><dt>쿠폰 할인</dt><dd>{won(prices.couponAmount)}</dd></div>
            <div><dt>포인트 사용</dt><dd>{`${currency.format(prices.pointAmount)}P`}</dd></div>
          </dl>
        </section>

        <section className="order-payment-section" aria-labelledby="order-method">
          <h2 id="order-method">결제 방법</h2>
          <fieldset className="order-card order-payment-choices" aria-labelledby="order-method">
            {methods.map(([value, label]) => (
              <div className="order-payment-option" key={value}>
                <label className="order-payment-choice">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={value}
                    checked={paymentMethod === value}
                    disabled={value === 'SAVED_ACCOUNT' || paymentPending || !!cardResult || !!closeWarning || refreshRequired}
                    onChange={() => {
                      setPaymentMethod(value)
                      if (value !== 'SAVED_CARD') setSavedCardId(null)
                      if (value === 'TOSS') setShowWidgets(true)
                      setPaymentError('')
                    }}
                  />
                  <span>{label}</span>
                  {value === 'SAVED_ACCOUNT' && <small>저장 계좌 조회 미지원</small>}
                </label>
                {value === 'SAVED_CARD' && paymentMethod === value && <SavedCardOptions sheet={sheet} onSelectCard={setSavedCardId} />}
                {value === 'TOSS' && showWidgets && sheet.customerKey && hasTossWidgetKey && (
                  <div className="order-toss-widget" hidden={paymentMethod !== 'TOSS'}>
                    {!widgets && !widgetError && <p role="status">토스 결제수단을 불러오는 중이에요.</p>}
                    <div id={methodsId} />
                    <div id={agreementId} />
                    {widgetError && (
                      <>
                        <p role="alert">{widgetError}</p>
                        <button type="button" onClick={() => {
                          setWidgetError('')
                          setWidgetAttempt((value) => value + 1)
                        }}>위젯 다시 불러오기</button>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </fieldset>
        </section>
      </div>

      {paymentPending && (
        <div className="order-payment-overlay">
          <div className="order-payment-loading" role="status">
            <span className="order-payment-spinner" aria-hidden="true" />
            <span>{refreshRequired ? '새 주문서 불러오는 중…' : '결제 진행 중…'}</span>
          </div>
        </div>
      )}

      <div className="order-dock">
        <div className="storefront-width order-dock-inner">
          <button className="order-continue" type="button" disabled={!paymentAvailable || paymentPending} onClick={handlePayment} aria-describedby={paymentStatus ? 'order-payment-status' : undefined}>
            {`${won(prices.paymentAmount)} · 결제하기`}
          </button>
          {paymentStatus && <p id="order-payment-status" className="order-payment-status" role="status">{paymentStatus}</p>}
          {paymentNotice && <p className="order-payment-status" role="status">{paymentNotice}</p>}
          {(paymentError || closeWarning) && <p className="order-payment-status" role="alert">{closeWarning || paymentError}</p>}
          {refreshRequired && !paymentPending && (
            <button className="order-continue" type="button" onClick={async () => {
              setPaymentPending(true)
              setPaymentError('')
              try {
                await renewOrderSheet(sheet)
              } finally {
                setPaymentPending(false)
              }
            }}>새 주문서 다시 불러오기</button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function OrderSheetPage() {
  const { variantId = '' } = useParams()
  const location = useLocation()
  const sessionReady = useAuthStore((state) => state.sessionReady)
  const accessToken = useAuthStore((state) => state.accessToken)
  const [params] = useSearchParams()
  const optionId = params.get('optionId') ?? ''
  const validVariant = /^[1-9]\d*$/.test(variantId)
  const validOrder = validVariant && /^[1-9]\d*$/.test(optionId)

  if (validOrder && sessionReady && !accessToken) {
    return <Navigate to="/auth" replace state={{ checkoutReturn: location.pathname + location.search }} />
  }

  return (
    <div className="storefront checkout-storefront">
      <header className="storefront-header">
        <div className="storefront-width storefront-header-inner order-header">
          <Link className="storefront-brand" to="/">AI<span>Commerce</span></Link>
          <Link className="order-back" to={validVariant ? `/product/detail/${variantId}` : '/'}><span aria-hidden="true">←</span> 쇼핑 계속하기</Link>
          <StorefrontSession />
        </div>
      </header>
      <main className="storefront-width storefront-main order-page">
        <h1>배송 및 결제</h1>
        {!validOrder && <p className="order-card" role="alert">상품과 사이즈를 선택한 뒤 다시 주문해 주세요.</p>}
        {validOrder && !sessionReady && <p role="status">로그인 상태를 확인하는 중이에요.</p>}
        {validOrder && sessionReady && accessToken && (
          <OrderSheet key={`${variantId}:${optionId}`} variantId={variantId} optionId={optionId} />
        )}
      </main>
    </div>
  )
}
