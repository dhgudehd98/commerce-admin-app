import { isAxiosError } from 'axios'
import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { fetchPaymentResult, type PaymentResult, type PaymentResultItem } from '../../api/order/payment'
import { useAuthStore } from '../../api/store/authStore'
import '../home/HomePage.css'
import './OrderSheetPage.css'

const money = new Intl.NumberFormat('ko-KR')

export default function PaymentCompletePage() {
  const { orderNumber = '' } = useParams()
  const accessToken = useAuthStore((state) => state.accessToken)
  const sessionReady = useAuthStore((state) => state.sessionReady)
  const valid = /^[A-Za-z0-9_-]{1,100}$/.test(orderNumber)

  if (valid && sessionReady && !accessToken) {
    return <Navigate to="/auth" replace state={{ checkoutReturn: `/order/complete/${orderNumber}` }} />
  }

  return (
    <div className="storefront checkout-storefront">
      <header className="storefront-header">
        <div className="storefront-width storefront-header-inner order-header">
          <Link className="storefront-brand" to="/">AI<span>Commerce</span></Link>
        </div>
      </header>
      <main className="storefront-width storefront-main order-page">
        {!valid && <p className="order-card" role="alert">주문번호를 확인해 주세요.</p>}
        {valid && !sessionReady && <p role="status">로그인 상태를 확인하는 중이에요.</p>}
        {valid && sessionReady && accessToken && <PaymentResultCard key={orderNumber} orderNumber={orderNumber} />}
      </main>
    </div>
  )
}

function PaymentResultCard({ orderNumber }: { orderNumber: string }) {
  const [result, setResult] = useState<PaymentResult | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchPaymentResult(orderNumber, controller.signal).then((data) => {
      if (!controller.signal.aborted) setResult(data)
    }).catch((cause: unknown) => {
      if (controller.signal.aborted) return
      const notFound = isAxiosError(cause) && cause.response?.status === 404
      setError(notFound ? '현재 로그인한 계정에서 해당 주문을 찾을 수 없어요.' : '결제 결과를 불러오지 못했어요.')
    })
    return () => controller.abort()
  }, [orderNumber, attempt])

  const paid = result?.paymentStatus === 'PAID'
  const loading = !result && !error
  const items = result?.items ?? []
  return (
    <section className="order-card payment-complete-card" aria-labelledby="payment-complete-title">
      {paid && <span className="payment-complete-icon" aria-hidden="true">✓</span>}
      <h1 id="payment-complete-title">
        {paid ? '결제가 완료됐어요' : loading ? '결제 확인 중…' : '결제 결과를 확인해 주세요'}
      </h1>
      {error && <p role="alert">{error}</p>}
      {result && !paid && <p role="status">결제 완료가 확인되지 않았어요. 다시 결제하기 전에 결과를 확인해 주세요.</p>}
      <dl className="order-lines payment-complete-details">
        <div><dt>주문번호</dt><dd>{orderNumber}</dd></div>
        {paid && result && (
          <>
            <div><dt>결제 금액</dt><dd>{money.format(result.amount)}원</dd></div>
            <div><dt>결제 방법</dt><dd>{result.paymentMethod === 'SAVED_CARD' ? '카드 간편결제' : '일반 결제'}</dd></div>
          </>
        )}
      </dl>
      {paid && items.length > 0 && (
        <section className="payment-complete-items" aria-labelledby="payment-complete-items-title">
          <h2 id="payment-complete-items-title">주문 상품</h2>
          <ul>
            {items.map((item) => <PurchasedItem key={item.orderItemId} item={item} />)}
          </ul>
        </section>
      )}
      {!loading && !paid && <button className="order-continue" type="button" onClick={() => {
        setResult(null)
        setError('')
        setAttempt((value) => value + 1)
      }}>결과 다시 확인</button>}
      <Link className="order-continue payment-complete-home" to="/">쇼핑 계속하기</Link>
    </section>
  )
}

function PurchasedItem({ item }: { item: PaymentResultItem }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <li className="payment-complete-item">
      <div className="payment-complete-thumbnail">
        {item.imageUrl && !imageFailed
          ? <img src={item.imageUrl} alt="" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />
          : <span>이미지 없음</span>}
      </div>
      <div className="payment-complete-item-info">
        <p>{item.brandName}</p>
        <strong>{item.productName}</strong>
        <p>{[item.size, `${item.quantity}개`].filter(Boolean).join(' · ')}</p>
        <strong>{money.format(item.totalPrice)}원</strong>
      </div>
    </li>
  )
}
