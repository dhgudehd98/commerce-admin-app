export type Row = Record<string, unknown>
export type Column = [label: string, field: string, style?: 'money' | 'status' | 'time' | 'compensation']
export type Page = { content: Row[]; number: number; totalPages: number; totalElements: number }

export const operations = [
  { path: '/admin', title: '운영 대시보드' },
  { path: '/admin/orders', title: '주문 내역 · 타임라인' },
  { path: '/admin/payment', title: '결제 내역' },
  { path: '/admin/payment/cancel', title: '결제 취소 내역' },
  { path: '/admin/payment/compensation', title: '결제 보상 내역' },
  { path: '/admin/transaction/history', title: 'PG 거래 조회' },
  { path: '/admin/batch', title: '배치 실행 내역' },
  { path: '/admin/cluster-evaluation', title: '회원 군집 평가' },
]

export const orderColumns: Column[] = [
  ['주문 ID', 'orderId'], ['주문번호', 'orderNumber'], ['주문자', 'memberName'],
  ['주문 금액', 'totalPrice', 'money'], ['주문 상태', 'orderStatus', 'status'],
  ['결제 상태', 'paymentStatus', 'status'], ['보상 대상', 'compensationRequired'], ['주문 시각', 'orderedAt', 'time'],
]

export const paymentColumns: Column[][] = [
  [
    ['결제 ID', 'paymentId'], ['주문번호', 'orderNumber'], ['주문자', 'memberName'],
    ['결제 요청 금액', 'amount', 'money'], ['결제 방법', 'paymentMethodLabel'], ['결제 상태', 'paymentStatus', 'status'],
    ['보상 대상', 'compensationRequired', 'compensation'], ['생성 시각', 'createdAt', 'time'], ['승인 반영 시각', 'paidAt', 'time'],
  ],
  [
    ['취소 ID', 'paymentCancellationId'], ['주문번호', 'orderNumber'], ['주문자', 'memberName'],
    ['취소 요청 금액', 'cancelAmount', 'money'], ['PG 취소 상태', 'cancellationStatus', 'status'],
    ['주문 취소 상태', 'orderCancellationStatus', 'status'], ['재고 처리', 'inventoryStatus', 'status'],
    ['취소 사유', 'cancelReason'], ['오류 코드', 'failCode'], ['오류 내역', 'failMessage'],
    ['요청 시각', 'requestedAt', 'time'], ['PG 취소 시각', 'canceledAt', 'time'], ['갱신 시각', 'updatedAt', 'time'],
  ],
  [
    ['보상 ID', 'compensationId'], ['주문번호', 'orderNumber'], ['주문자', 'memberName'],
    ['대상 금액', 'requestAmount', 'money'], ['보상 상태', 'compensationStatus', 'status'], ['종료 결과', 'result', 'status'],
    ['재시도', 'retryCount'], ['연결된 PG 취소', 'paymentCancellationId'], ['사유 코드', 'reasonCode'],
    ['마지막 코드', 'lastErrorCode'], ['생성 시각', 'createdAt', 'time'], ['갱신 시각', 'updatedAt', 'time'], ['확인 시각', 'checkedAt', 'time'],
  ],
]

export const numberFormat = new Intl.NumberFormat('ko-KR')
const dateTime = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'Asia/Seoul' })

export function display(value: unknown, style?: Column[2]) {
  if (value == null || value === '') return '—'
  if (typeof value === 'boolean') return value ? '예' : '아니요'
  if (typeof value === 'number') return numberFormat.format(value) + (style === 'money' ? '원' : '')
  if (typeof value !== 'string') return JSON.stringify(value)
  if (style === 'time') {
    if (!/(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return value.replace('T', ' ')
    const parsed = new Date(value)
    if (!Number.isNaN(parsed.getTime())) return dateTime.format(parsed)
  }
  return value
}

export function dateInSeoul(daysAgo = 0) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' })
    .format(new Date(Date.now() - daysAgo * 86_400_000))
}
