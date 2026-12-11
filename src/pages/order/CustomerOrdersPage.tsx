import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchCustomerOrderDetail, type CustomerOrderDetail } from '../../api/order/orderDetail'
import { fetchCustomerOrders, type CustomerOrder } from '../../api/order/orderList'
import ReviewWriteForm from './ReviewWriteForm'
import { useAuthStore } from '../../api/store/authStore'
import '../home/HomePage.css'
import './CustomerOrdersPage.css'

function MyPageSidebar() {
  const shoppingMenus = ['판매 내역', '보관판매', '관심', '리뷰 쓰기', '포인트', '쿠폰']
  const accountMenus = [
    '로그인 정보', '프로필 관리', '주소록', '간편결제 카드 관리',
    '판매 정산 계좌 관리', '현금영수증 관리', '로그인 기기 관리', '나의 맞춤 정보',
  ]

  return (
    <nav className="customer-account-nav" aria-label="마이페이지 메뉴">
      <h2>마이페이지</h2>
      <ul>
        <li>
          <Link to="/order/list" className="customer-account-current" aria-current="true">
            구매 내역
          </Link>
        </li>
        {shoppingMenus.map((label) => (
          <li key={label}><span aria-disabled="true">{label}</span></li>
        ))}
      </ul>
      <h3>내 정보</h3>
      <ul>
        {accountMenus.map((label) => (
          <li key={label}><span aria-disabled="true">{label}</span></li>
        ))}
      </ul>
    </nav>
  )
}

function OrdersLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="storefront">
      <main className="storefront-width storefront-main customer-orders">
        <MyPageSidebar />
        <div className="customer-account-content">
          <h1>{title}</h1>
          {children}
        </div>
      </main>
    </div>
  )
}

const cancelLabels: Record<string, string> = {
  CANCEL_REQUEST: '취소 요청 접수',
  CANCELING: '취소 처리 중',
  CANCELED: '취소 완료',
  CANCEL_FAILED: '취소 실패',
  '주문 취소 요청': '취소 요청 접수',
  '주문 취소 진행중': '취소 처리 중',
  '주문 취소 완료': '취소 완료',
  취소: '취소 실패',
}

const deliveryLabels: Record<string, string> = {
  PREPARING: '배송 준비 중',
  SHIPPED: '배송 중',
  DELIVERED: '배송 완료',
  CANCELED: '배송 취소',
}

function OrderRow({ order }: { order: CustomerOrder }) {
  const [imageFailed, setImageFailed] = useState(false)
  const status = cancelLabels[order.orderStatus] ??
    deliveryLabels[order.deliveryStatus ?? ''] ??
    (order.orderStatus === 'PAID' || order.paymentStatus === 'PAID' ? '결제 완료' : order.orderStatus)

  return (
    <li className="customer-order">
      <Link className="customer-order-link" to={`/order/${encodeURIComponent(order.orderNumber)}`}>
        <div className="customer-order-meta">
          <div className="customer-order-numbers">
            <strong>결제번호 {order.paymentKey ?? '—'}</strong>
            <span>주문번호 {order.orderNumber}</span>
          </div>
          <span><time dateTime={order.orderedAt}>{order.orderedAt.replace('T', ' ').slice(0, 16)}</time> <span aria-hidden="true">›</span></span>
        </div>
        <div className="customer-order-body">
          <div className="customer-order-image">
            {order.imageUrl && !imageFailed
              ? <img src={order.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />
              : <span>이미지 없음</span>}
          </div>
          <div>
            <p>{order.productName || '주문 상품'}</p>
            {order.size && <small>{order.size} 사이즈</small>}
          </div>
          <div className="customer-order-status">
            <strong className={status === '취소 완료' ? 'customer-order-canceled' : undefined}>{status}</strong>
            {order.cancelRequestAvailable && <small>취소 요청 가능</small>}
          </div>
        </div>
      </Link>
    </li>
  )
}

function OrderList() {
  const [orders, setOrders] = useState<CustomerOrder[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const controller = new AbortController()
    fetchCustomerOrders(controller.signal).then((data) => {
      if (!controller.signal.aborted) setOrders(data)
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [attempt])

  const visible = orders?.filter((order) => filter === 'all' ||
    (filter === 'cancellation' ? Object.hasOwn(cancelLabels, order.orderStatus) : !Object.hasOwn(cancelLabels, order.orderStatus)))

  return (
    <>
      <select className="customer-order-filter" aria-label="주문 상태 필터" value={filter} onChange={(event) => setFilter(event.target.value)}>
        <option value="all">전체</option>
        <option value="purchase">구매 내역</option>
        <option value="cancellation">취소 내역</option>
      </select>
      {failed ? <div className="customer-order-message">
        <p role="alert">주문 목록을 불러오지 못했어요.</p>
        <button type="button" onClick={() => { setFailed(false); setAttempt((value) => value + 1) }}>다시 시도</button>
      </div> : !visible ? <p role="status">주문 목록을 불러오는 중이에요.</p>
        : visible.length === 0 ? <p className="customer-order-message" role="status">표시할 주문이 없어요.</p>
          : <ul className="customer-order-list">{visible.map((order) => <OrderRow key={order.orderId} order={order} />)}</ul>}
    </>
  )
}

export default function CustomerOrdersPage() {
  const accessToken = useAuthStore((state) => state.accessToken)

  return (
    <OrdersLayout title="내 주문 목록">
      {accessToken ? <OrderList /> : <Link to="/auth" state={{ returnToOrders: true }}>로그인하고 주문 내역 보기 ›</Link>}
    </OrdersLayout>
  )
}

const requestLabels: Record<string, string> = {
  NONE: '요청사항 없음',
  DOOR: '문 앞에 놓아주세요',
  SECURITY_OFFICE: '경비실에 맡겨주세요',
}

const paymentLabels: Record<string, string> = {
  PAID: '결제 완료',
  CANCELED: '결제 취소',
  PROCESSING: '결제 처리 중',
}

function formatOrderDate(value: string | null) {
  return value ? value.replace('T', ' ').slice(0, 16) : '—'
}

function formatOrderAmount(value: number | null) {
  return value == null ? '—' : `${value.toLocaleString('ko-KR')}원`
}

function OrderDetail({ order }: { order: CustomerOrderDetail }) {
  const { product, delivery, payment } = order
  return (
    <article className="customer-order-detail">
      <section className="customer-order-summary">
        <div className="customer-order-meta">
          <div className="customer-order-numbers">
            <strong>결제번호 {payment?.paymentKey ?? '—'}</strong>
            <span>주문번호 {order.orderNumber}</span>
          </div>
          <time dateTime={order.orderedAt}>{formatOrderDate(order.orderedAt)}</time>
        </div>
        <div className="customer-order-detail-product">
          <div className="customer-order-detail-image" aria-hidden="true">
            {product.imageUrl && <img src={product.imageUrl} alt="" />}
          </div>
          <div>
            <strong>{product.productName ?? '상품 정보 없음'}</strong>
            {product.brandName && <p>{product.brandName}</p>}
            <small>{product.size ?? '—'} · {product.quantity ?? '—'}개</small>
          </div>
        </div>
        <div className="customer-order-product-actions">
          {product.variantId != null ? (
            <Link className="customer-order-product-action" to={`/product/detail/${product.variantId}`}>
              상품 상세
            </Link>
          ) : (
            <button className="customer-order-product-action" type="button" disabled>상품 상세</button>
          )}
          {order.reviewWriteAvailable ? (
            <Link className="customer-order-product-action" to={`/order/${encodeURIComponent(order.orderNumber)}/review`}>
              리뷰 작성
            </Link>
          ) : (
            <button className="customer-order-product-action" type="button" disabled>리뷰 작성</button>
          )}
        </div>
      </section>
      <section>
        <h2>결제 내역</h2>
        {payment ? <dl>
          <dt>거래 일시</dt><dd>{formatOrderDate(payment.paidAt)}</dd>
          <dt>결제 상태</dt><dd>{paymentLabels[payment.status] ?? payment.status}</dd>
          <dt>결제 수단</dt><dd>{payment.methodLabel ?? payment.method ?? '—'}</dd>
          {payment.cardCompany && <><dt>카드사</dt><dd>{payment.cardCompany}</dd></>}
          {payment.installmentMonths != null && <><dt>할부</dt><dd>{payment.installmentMonths > 1 ? `${payment.installmentMonths}개월` : '일시불'}</dd></>}
          <dt>상품 금액</dt><dd>{formatOrderAmount(product.productAmount)}</dd>
          <dt>결제 금액</dt><dd><strong>{formatOrderAmount(payment.amount)}</strong></dd>
        </dl> : <p>결제 내역이 없어요.</p>}
      </section>
      <section>
        <h2>배송 주소</h2>
        {delivery ? <dl>
          <dt>받는 사람</dt><dd>{delivery.recipientName}</dd>
          <dt>휴대폰 번호</dt><dd>{delivery.recipientPhone}</dd>
          <dt>주소</dt><dd>({delivery.zipCode}) {delivery.address} {delivery.addressDetail}</dd>
          {delivery.trackingNumber && <><dt>운송장</dt><dd>{delivery.company} {delivery.trackingNumber}</dd></>}
        </dl> : <p>배송 정보가 없어요.</p>}
      </section>
      <section>
        <h2>배송 요청사항</h2>
        <dl>
          <dt>요청 사항</dt>
          <dd>{delivery?.deliveryRequestMessage || requestLabels[delivery?.receiverMethod ?? ''] || '—'}</dd>
        </dl>
      </section>
    </article>
  )
}

function OrderDetailContent({ orderNumber, review }: { orderNumber: string; review: boolean }) {
  const [order, setOrder] = useState<CustomerOrderDetail | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    void fetchCustomerOrderDetail(orderNumber, controller.signal)
      .then((detail) => { if (!controller.signal.aborted) setOrder(detail) })
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [orderNumber])

  if (failed) return <p role="alert">주문 상세를 불러오지 못했어요.</p>
  if (!order) return <p role="status">주문 상세를 불러오는 중이에요.</p>
  return review ? <ReviewWriteForm order={order} /> : <OrderDetail order={order} />
}

export function CustomerOrderDetailPage({ review = false }: { review?: boolean }) {
  const { orderNumber } = useParams()
  const accessToken = useAuthStore((state) => state.accessToken)

  return (
    <OrdersLayout title={review ? "리뷰 작성" : "주문 상세"}>
      {accessToken
        ? orderNumber && <OrderDetailContent key={`${orderNumber}:${review}`} orderNumber={orderNumber} review={review} />
        : <p>로그인한 뒤 주문 상세를 볼 수 있어요.</p>}
      <Link to="/order/list">내 주문 목록으로 돌아가기 ›</Link>
    </OrdersLayout>
  )
}
