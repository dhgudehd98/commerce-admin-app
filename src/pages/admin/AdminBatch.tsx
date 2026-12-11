import { useState } from 'react'
import { AdminDialog, AdminTable, DetailFields, PagedTable } from './AdminUi'
import type { Column, Row } from './adminData'

const common: Column[] = [['실행 ID', 'id'], ['대상 일자', 'targetDate'], ['상태', 'status', 'status']]
const timestamps: Column[] = [['시작 시각', 'startedAt', 'time'], ['완료 시각', 'completedAt', 'time']]
const collection: Column[] = [...common, ['수집 건수', 'collectedCount'], ...timestamps]
const reconciliation: Column[] = [
  ...common, ['수집 실행 ID', 'collectionRunId'], ['PG 거래', 'pgCount'], ['검사', 'processedCount'],
  ['정상', 'matchedCount'], ['불일치', 'mismatchCount'], ['내부 확인', 'internalCheckedCount'],
  ['내부 거래만', 'internalOnlyCount'], ['제외', 'excludedCount'], ...timestamps,
]
const results: Column[] = [
  ['결과 ID', 'id'], ['주문번호', 'orderNumber'], ['거래 유형', 'transactionType'], ['PG 금액', 'pgAmount', 'money'],
  ['금액 차이', 'amountDiff', 'money'], ['검사 시각', 'checkedAt', 'time'],
]
const resultStatus = { '': '전체', MATCHED: '정상', MISMATCHED: '불일치', EXCLUDED: '제외' }
const runStatus = { '': '전체', RUNNING: '실행 중', COMPLETED: '완료', FAILED: '실패' }

function RunDetail({ run, isReconciliation, onClose }: { run: Row; isReconciliation: boolean; onClose: () => void }) {
  const [status, setStatus] = useState('')
  const [result, setResult] = useState<Row | null>(null)
  const mismatches = status === 'MISMATCHED'
  const columns: Column[] = mismatches ? results : [...results, ['결과', 'status', 'status']]
  return <AdminDialog title={`배치 실행 #${String(run.id)}`} onClose={onClose}>
    <DetailFields row={run} columns={[
      ...(isReconciliation ? reconciliation : collection), ['오류 코드', 'errorCode'], ['오류 내용', 'errorMessage'],
    ]} />
    {isReconciliation && <>
      <div className="admin-toolbar">
        <h3>거래별 검사 결과</h3>
        <label>결과 상태 <select value={status} onChange={(event) => { setStatus(event.target.value); setResult(null) }}>
          {Object.entries(resultStatus).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
      </div>
      <PagedTable key={status} endpoint={`/api/admin/batch/reconciliation/${String(run.id)}/${mismatches ? 'mismatches' : 'results'}`}
        params={status && !mismatches ? new URLSearchParams({ status }).toString() : ''}
        columns={columns} label="거래별 검사 결과" action={setResult} />
      {result && <section className="admin-panel">
        <h3>거래 검사 결과 상세</h3>
        <DetailFields row={result} columns={[...columns, ['제외 사유', 'exclusionReason']]} />
        <AdminTable columns={[
          ['코드', 'code'], ['비교 필드', 'fieldName'], ['PG 값', 'pgValue'], ['내부 값', 'internalValue'], ['설명', 'description'],
        ]} rows={Array.isArray(result.issues) ? result.issues : []} label="불일치 항목" />
      </section>}
    </>}
  </AdminDialog>
}

export default function AdminBatch() {
  const [type, setType] = useState<'reconciliation' | 'collection'>('reconciliation')
  const [filters, setFilters] = useState('')
  const [revision, setRevision] = useState(0)
  const [run, setRun] = useState<Row | null>(null)
  const isReconciliation = type === 'reconciliation'

  return <>
    <header><h1>배치 실행 내역</h1><p>PG 거래 수집과 대사 실행 결과를 확인합니다.</p></header>
    <div className="admin-tabs" aria-label="배치 종류">
      <button type="button" aria-pressed={isReconciliation} onClick={() => setType('reconciliation')}>거래 대사</button>
      <button type="button" aria-pressed={!isReconciliation} onClick={() => setType('collection')}>PG 거래 수집</button>
    </div>
    <form className="admin-panel admin-toolbar" onSubmit={(event) => {
      event.preventDefault()
      const input = new FormData(event.currentTarget)
      const from = String(input.get('from'))
      const to = String(input.get('to'))
      if (from && to && from > to) {
        const field = event.currentTarget.elements.namedItem('to') as HTMLInputElement
        field.setCustomValidity('종료일은 시작일 이후로 선택해 주세요.')
        field.reportValidity()
        return
      }
      const params = new URLSearchParams()
      for (const key of ['from', 'to', 'status']) {
        const value = String(input.get(key))
        if (value) params.set(key, value)
      }
      setFilters(params.toString())
      setRevision((value) => value + 1)
    }}>
      <label>시작일 <input name="from" type="date" onInput={(event) => {
        const end = event.currentTarget.form?.elements.namedItem('to')
        if (end instanceof HTMLInputElement) end.setCustomValidity('')
      }} /></label>
      <label>종료일 <input name="to" type="date" onInput={(event) => event.currentTarget.setCustomValidity('')} /></label>
      <label>실행 상태 <select name="status">{Object.entries(runStatus).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <button className="admin-primary">조회</button>
    </form>
    <PagedTable key={`${type}:${revision}`} endpoint={`/api/admin/batch/${type}/list`} params={filters}
      columns={isReconciliation ? reconciliation : collection} maxSize={100} label="배치 실행 목록" action={setRun} actionLabel="실행 상세" />
    {run && <RunDetail run={run} isReconciliation={isReconciliation} onClose={() => setRun(null)} />}
  </>
}
