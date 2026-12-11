import { useState, type FormEvent } from 'react'
import { AdminDialog, AdminTable, QueryStatus } from './AdminUi'
import { useAdminQuery } from './useAdminQuery'
import { dateInSeoul, type Column, type Row } from './adminData'

const columns: Column[] = [
  ['거래 시각 (KST)', 'transactionAt', 'time'], ['상태', 'status', 'status'], ['주문번호', 'orderId'],
  ['결제 수단', 'method'], ['금액', 'amount', 'money'], ['거래 키', 'transactionKey'], ['결제 키', 'paymentKey'],
]

export default function AdminTransactions() {
  const [filters, setFilters] = useState(() => ({ from: dateInSeoul() + 'T00:00', to: dateInSeoul() + 'T23:59:59', limit: '100' }))
  const [cursors, setCursors] = useState<string[]>([])
  const [detail, setDetail] = useState<Row | null>(null)
  const cursor = cursors.at(-1)
  const params = new URLSearchParams(filters)
  if (cursor) params.set('startingAfter', cursor)
  const query = useAdminQuery<{ transactions: Row[] }>('/api/admin/transaction/history/list?' + params)
  const rows = Array.isArray(query.data?.transactions) ? query.data.transactions : undefined
  const next = rows?.at(-1)?.transactionKey

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const from = String(data.get('from'))
    const to = String(data.get('to'))
    if (from > to) {
      const input = event.currentTarget.elements.namedItem('to') as HTMLInputElement
      input.setCustomValidity('종료 시각은 시작 시각 이후로 선택해 주세요.')
      input.reportValidity()
      return
    }
    setCursors([])
    setFilters({
      from: from.length === 16 ? from + ':00' : from,
      to: to.length === 16 ? to + ':00' : to,
      limit: String(data.get('limit')),
    })
    query.reload()
  }

  return <>
    <header><h1>PG 거래 조회</h1></header>
    <form className="admin-panel admin-toolbar" onSubmit={submit}>
      <label>시작 시각 (KST) <input name="from" type="datetime-local" step="1" required defaultValue={filters.from} onInput={(event) => {
        const end = event.currentTarget.form?.elements.namedItem('to')
        if (end instanceof HTMLInputElement) end.setCustomValidity('')
      }} /></label>
      <label>종료 시각 (KST) <input name="to" type="datetime-local" step="1" required defaultValue={filters.to} onInput={(event) => event.currentTarget.setCustomValidity('')} /></label>
      <label>페이지당 건수 <select name="limit" defaultValue={filters.limit}>{[100, 500, 1000, 5000].map((limit) => <option key={limit}>{limit}</option>)}</select></label>
      <button className="admin-primary">조회</button>
    </form>
    <section className="admin-panel">
      {rows ? <>
        <div className="admin-toolbar">현재 페이지 {rows.length}건</div>
        <AdminTable columns={columns} rows={rows} label="PG 거래 내역" action={setDetail} />
      </> : <QueryStatus error={query.error ?? (query.data ? '거래 응답 형식을 확인해 주세요.' : undefined)} reload={query.reload} />}
      <div className="admin-toolbar admin-pagination">
        <button type="button" disabled={!cursors.length} onClick={() => setCursors(cursors.slice(0, -1))}>이전</button>
        <span>{cursors.length + 1} 페이지</span>
        <button type="button" disabled={rows?.length !== Number(filters.limit) || typeof next !== 'string' || !next || next === cursor}
          onClick={() => { if (typeof next === 'string') setCursors([...cursors, next]) }}>다음</button>
      </div>
    </section>
    {detail && <AdminDialog title="PG 거래 응답 상세" onClose={() => setDetail(null)}><pre>{JSON.stringify(detail, null, 2)}</pre></AdminDialog>}
  </>
}
