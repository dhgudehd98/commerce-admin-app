import { useState } from 'react'
import { AdminDialog, DetailFields, PagedTable, QueryStatus } from './AdminUi'
import { useAdminQuery } from './useAdminQuery'
import { operations, orderColumns, paymentColumns, type Column, type Row } from './adminData'

const timelineGroups: [string, string, Column[]][] = [
  ['order', '주문', orderColumns.filter(([, field]) => !['paymentStatus', 'compensationRequired'].includes(field))],
  ['payment', '결제', [
    ['결제 ID', 'paymentId'], ['상태', 'status'], ['금액', 'amount', 'money'],
    ['결제 방법', 'paymentMethod'], ['실패 사유', 'failReason'],
    ['생성 시각', 'createdAt', 'time'], ['승인 시각', 'paidAt', 'time'],
  ]],
  ['cancellation', '취소', [
    ['주문 취소 상태', 'orderCancelStatus'], ['결제 취소 상태', 'paymentCancelStatus'],
    ['금액', 'cancelAmount', 'money'], ['사유', 'cancelReason'], ['재고 처리', 'inventoryStatus'],
    ['요청 시각', 'requestedAt', 'time'], ['취소 시각', 'canceledAt', 'time'], ['완료 시각', 'completedAt', 'time'],
  ]],
  ['compensation', '보상', [
    ['보상 ID', 'compensationId'], ['보상 상태', 'status'], ['결과', 'result'], ['요청 금액', 'requestAmount', 'money'],
    ['재시도 횟수', 'retryCount'], ['오류 코드', 'lastErrorCode'], ['확인 시각', 'checkedAt', 'time'],
  ]],
]

function Timeline({ orderId }: { orderId: number }) {
  const query = useAdminQuery<Record<string, Row | null>>(`/api/admin/orders/${orderId}/timeline`)
  const timeline = query.data
  if (!timeline) return <QueryStatus error={query.error} reload={query.reload} />
  return <div className="admin-detail-grid">{timelineGroups.map(([field, title, columns]) => {
    const row = timeline[field]
    return <section className="admin-panel" key={field}><h3>{title}</h3>
      {row ? <DetailFields row={row} columns={columns} /> : <p>처리 내역이 없습니다.</p>}
    </section>
  })}</div>
}

export function AdminOrders() {
  const [orderId, setOrderId] = useState<number | null>(null)
  return <>
    <header><h1>주문 목록</h1><p>주문별 결제·취소·보상 상태와 처리 시각을 확인합니다.</p></header>
    <PagedTable endpoint="/api/admin/orders/list" columns={orderColumns} label="주문 목록" actionLabel="타임라인"
      action={(row) => { if (typeof row.orderId === 'number') setOrderId(row.orderId) }} />
    {orderId != null && <AdminDialog title={`주문 #${orderId} 타임라인`} onClose={() => setOrderId(null)}><Timeline orderId={orderId} /></AdminDialog>}
  </>
}

export function AdminPayments({ kind }: { kind: 0 | 1 | 2 }) {
  const { path, title } = operations[kind + 2]
  return <>
    <header><h1>{title}</h1></header>
    <PagedTable key={path} endpoint={`/api${path}/list`} columns={paymentColumns[kind]} label={title} />
  </>
}
