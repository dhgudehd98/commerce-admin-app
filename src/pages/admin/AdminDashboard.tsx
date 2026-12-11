import { useState } from 'react'
import { Link } from 'react-router-dom'
import { dateInSeoul, display, operations, type Row } from './adminData'
import { QueryStatus } from './AdminUi'
import { useAdminQuery } from './useAdminQuery'

const amounts = [
  ['승인 금액', 'approvalAmount', 'approvalCount'],
  ['취소 금액', 'cancellationAmount', 'cancellationCount'],
  ['순결제액', 'netAmount', ''],
]
const work = [
  ['확인 필요 주문', 'attentionOrderCount', '관리자 확인 또는 장기 대기'],
  ['보상 대기', 'pendingCompensationCount', '보상 실행을 기다리는 작업'],
  ['취소 결과 확인 중', 'unconfirmedCancellationCount', 'PG 취소 진행 중·결과 미확정'],
  ['후속 처리 대기', 'followUpPendingCount', '상품 복귀·재고 처리 대기'],
  ['재시도 소진 주문', 'retryExhaustedOrderCount', '자동 재시도 한도 도달'],
]

export default function AdminDashboard() {
  const [period, setPeriod] = useState(() => ({ from: dateInSeoul(6), to: dateInSeoul() }))
  const [draft, setDraft] = useState(period)
  const { data, error, reload } = useAdminQuery<Row>('/api/admin/stats?' + new URLSearchParams(period))
  return (
    <>
      <header><h1>결제 운영 대시보드</h1><p>기간별 거래 실적과 현재 처리 현황을 확인합니다.</p></header>
      <form className="admin-panel admin-toolbar" onSubmit={(event) => {
        event.preventDefault()
        if (draft.from === period.from && draft.to === period.to) reload()
        else setPeriod(draft)
      }}>
        <label>시작일 <input type="date" required max={draft.to} value={draft.from} onChange={(event) => setDraft({ ...draft, from: event.target.value })} /></label>
        <label>종료일 <input type="date" required min={draft.from} value={draft.to} onChange={(event) => setDraft({ ...draft, to: event.target.value })} /></label>
        <button className="admin-primary">조회</button>
        <div className="admin-presets">
          {[[0, '오늘'], [6, '최근 7일'], [29, '최근 30일']].map(([offset, label]) => (
            <button key={label} type="button" onClick={() => {
              const next = { from: dateInSeoul(Number(offset)), to: dateInSeoul() }
              setDraft(next)
              setPeriod(next)
            }}>{label}</button>
          ))}
          <button type="button" onClick={reload}>새로고침</button>
        </div>
      </form>
      {!data && <QueryStatus error={error} reload={reload} />}
      <section>
        <div className="admin-section-heading"><h2>기간별 거래 실적</h2><span>{display(data?.from ?? period.from)} ~ {display(data?.to ?? period.to)} · {display(data?.timezone ?? 'KST')}</span></div>
        <div className="admin-metrics admin-metrics--amount">{amounts.map(([label, field, count]) => (
          <div className={`admin-panel admin-metric ${field === 'netAmount' ? 'admin-metric--net' : ''}`} key={field}>
            <h3>{label}</h3><strong>{display(data?.[field])} <small>원</small></strong>
            <p>{count ? `${label.split(' ')[0]} ${display(data?.[count])}건` : '선택 기간의 승인 금액 − 취소 금액'}</p>
          </div>
        ))}</div>
      </section>
      <section>
        <div className="admin-section-heading"><h2>현재 처리 현황</h2><span>조회 기준 {display(data?.asOf, 'time')}</span></div>
        <div className="admin-metrics admin-metrics--work">{work.map(([label, field, note]) => (
          <div className={`admin-panel admin-metric ${field === 'attentionOrderCount' ? 'admin-metric--attention' : ''}`} key={field}>
            <h3>{label}</h3><strong>{display(data?.[field])} <small>건</small></strong><p>{note}</p>
          </div>
        ))}</div>
      </section>
      <section>
        <h2>내역 확인</h2>
        <div className="admin-shortcuts">{operations.slice(1).map(({ path, title }) => <Link className="admin-panel" key={path} to={path}>{title}<span aria-hidden="true">↗</span></Link>)}</div>
      </section>
    </>
  )
}
