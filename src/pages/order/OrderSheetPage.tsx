import { isAxiosError } from 'axios'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { fetchOrderSheet, type OrderSheetData } from '../../api/order/orderSheet'
import { hasTossPaymentKey, requestTossPayment } from '../../api/order/tossPayment'
import { fetchProductDetail, type ProductDetail } from '../../api/product/detail'
import '../home/HomePage.css'
import './OrderSheetPage.css'

const currency = new Intl.NumberFormat('ko-KR')
const won = (price: number) => `${currency.format(price)}원`

const methods = [
  ['SAVED_ACCOUNT', '계좌 간편결제'],
  ['SAVED_CARD', '카드 간편결제'],
  ['TOSS', '일반 결제 (일시불·할부)'],
]

function OrderSheet({ variantId, optionId }: { variantId: string; optionId: string }) {
  const [paymentPending, setPaymentPending] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [sheet, setSheet] = useState<OrderSheetData | null>(null)
  const [error, setError] = useState('')
  const [detail, setDetail] = useState<ProductDetail | null>(null)
  const [preview, setPreview] = useState(false)
  const [detailFailed, setDetailFailed] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchOrderSheet(variantId, optionId, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        if (result) setSheet(result)
        else setPreview(true)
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
      .catch(() => {
        if (!controller.signal.aborted) setDetailFailed(true)
      })

    return () => controller.abort()
  }, [variantId, optionId, attempt])

  async function handlePayment() {
    if (!sheet || paymentPending) return
    setPaymentPending(true)
    setPaymentError('')
    try {
      await requestTossPayment(sheet)
    } catch (error) {
      const backendMessage = isAxiosError<{ message?: string }>(error) ? error.response?.data?.message : undefined
      setPaymentError(backendMessage || (error instanceof Error ? error.message : '결제 요청에 실패했어요.'))
    } finally {
      setPaymentPending(false)
    }
  }

  const loadError = error || (preview && detailFailed ? '주문 상품을 불러오지 못했어요.' : '')
  if (loadError) return (
    <div className="order-card">
      <p role="alert">{loadError}</p>
      <button type="button" onClick={() => {
        setError('')
        setDetailFailed(false)
        setAttempt((value) => value + 1)
      }}>다시 시도</button>
    </div>
  )
  if (!sheet && !(preview && detail)) return <p role="status">주문서를 불러오는 중이에요.</p>

  const option = detail?.options.find((item) => String(item.optionId) === optionId)
  if (preview && (!option?.purchasable || detail?.status !== 'ON_SALE')) {
    return <p className="order-card" role="alert">선택한 사이즈를 구매할 수 없어요.</p>
  }

  const receiver = sheet?.receiver
  const prices = sheet?.orderSheetPriceDto
  const productName = sheet?.orderSheetProductDto.variantName ?? detail?.productName
  const productSize = sheet?.orderSheetProductDto.size ?? option?.size
  const productPrice = sheet?.orderSheetProductDto.productPrice ?? option?.price
  const images = detail?.images ?? []
  const image = (images.find(({ imageType }) => imageType === 'THUMBNAIL') ?? images[0])?.imageUrl
  const address = [receiver?.zipCode && `[${receiver.zipCode}]`, receiver?.address, receiver?.addressDetail].filter(Boolean).join(' ')
  const request = receiver?.deliveryRequestMessage?.trim() || (
    receiver?.receiverMethod === 'DOOR' ? '문 앞에 놓아주세요' : '배송 요청사항 없음'
  )
  const paymentAvailable = !!(sheet?.customerKey && sheet.orderNumber && hasTossPaymentKey)
  const paymentStatus = !sheet?.customerKey || !sheet.orderNumber
    ? '주문서 데이터 연동 후 결제할 수 있어요.'
    : !hasTossPaymentKey ? '토스 일반 결제 클라이언트 키를 확인해 주세요.' : ''
  const amount = (value?: number) => value === undefined ? '—' : won(value)

  return (
    <div className="order-layout">
      <div className="order-sections">
        <section className="order-card" aria-labelledby="order-address">
          <h2 id="order-address">배송 주소</h2>
          {receiver ? <dl className="order-lines order-address">
            <div><dt>받는 분</dt><dd>{receiver?.name || '미등록'}</dd></div>
            <div><dt>연락처</dt><dd>{receiver?.phone || '미등록'}</dd></div>
            <div><dt>주소</dt><dd>{address || '미등록'}</dd></div>
            <div><dt>배송 요청사항</dt><dd>{request}</dd></div>
          </dl> : <p>주문서 데이터 연동 후 수령인과 주소를 표시해요.</p>}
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
              <h3>{productName}</h3>
              <p className="order-size">{productSize} 사이즈</p>
            </div>
            <strong>{amount(productPrice)}</strong>
          </div>
        </section>

        <section className="order-card" aria-labelledby="order-discount">
          <h2 id="order-discount">할인 및 포인트</h2>
          <dl className="order-lines">
            <div><dt>쿠폰 할인</dt><dd>{amount(prices?.couponAmount)}</dd></div>
            <div><dt>포인트 사용</dt><dd>{prices ? `${currency.format(prices.pointAmount)}P` : '—'}</dd></div>
          </dl>
        </section>

        <section className="order-card" aria-labelledby="order-method">
          <h2 id="order-method">결제 방법</h2>
          <fieldset className="order-methods" aria-labelledby="order-method">
            {methods.map(([value, label]) => (
              <label key={value}>
                <input type="radio" name="paymentMethod" value={value} defaultChecked={value === 'TOSS'} disabled={value !== 'TOSS'} />
                <span>{label}</span>
                {value !== 'TOSS' && <small>연동 예정</small>}
              </label>
            ))}
          </fieldset>
        </section>
      </div>

      <section className="order-card order-summary" aria-labelledby="order-summary">
        <h2 id="order-summary">최종 주문정보</h2>
        <dl className="order-lines">
          <div><dt>상품 금액</dt><dd>{amount(prices?.productTotalPrice ?? productPrice)}</dd></div>
          <div><dt>배송비</dt><dd>{amount(prices?.deliveryPrice)}</dd></div>
          <div><dt>쿠폰 할인</dt><dd>{amount(prices && -prices.couponAmount)}</dd></div>
          <div><dt>포인트 사용</dt><dd>{amount(prices && -prices.pointAmount)}</dd></div>
          <div className="order-total"><dt>총 결제금액</dt><dd>{prices ? won(prices.paymentAmount) : '확인 대기'}</dd></div>
        </dl>
        <button className="order-continue" type="button" disabled={!paymentAvailable || paymentPending} onClick={handlePayment} aria-describedby={paymentStatus ? 'order-payment-status' : undefined}>
          {paymentPending ? '결제 준비 중…' : prices ? `${won(prices.paymentAmount)} · 결제하기` : '결제하기'}
        </button>
        {paymentStatus && <p id="order-payment-status" className="order-payment-status">{paymentStatus}</p>}
        {paymentError && <p className="order-payment-status" role="alert">{paymentError}</p>}
      </section>
    </div>
  )
}

export default function OrderSheetPage() {
  const { variantId = '' } = useParams()
  const [params] = useSearchParams()
  const optionId = params.get('optionId') ?? ''
  const validVariant = /^[1-9]\d*$/.test(variantId)
  const validOrder = validVariant && /^[1-9]\d*$/.test(optionId)

  return (
    <div className="storefront checkout-storefront">
      <header className="storefront-header">
        <div className="storefront-width storefront-header-inner order-header">
          <Link className="storefront-brand" to="/">AI<span>Commerce</span></Link>
          <Link className="order-back" to={validVariant ? `/product/detail/${variantId}` : '/'}><span aria-hidden="true">←</span> 쇼핑 계속하기</Link>
        </div>
      </header>
      <main className="storefront-width storefront-main order-page">
        <h1>배송 및 결제</h1>
        {validOrder
          ? <OrderSheet key={`${variantId}:${optionId}`} variantId={variantId} optionId={optionId} />
          : <p className="order-card" role="alert">상품과 사이즈를 선택한 뒤 다시 주문해 주세요.</p>}
      </main>
    </div>
  )
}
