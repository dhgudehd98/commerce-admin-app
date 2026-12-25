import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useAdminQuery } from './useAdminQuery'
import { display, numberFormat, type Column, type Page, type Row } from './adminData'

export function QueryStatus({ error, reload }: { error?: string; reload: () => void }) {
  return error ? <p role="alert" className="admin-message">{error} <button type="button" onClick={reload}>다시 시도</button></p>
    : <p role="status" className="admin-message">불러오는 중…</p>
}

export function AdminTable({ columns, rows, action, actionLabel = '상세', label }: {
  columns: Column[]; rows: Row[]; action?: (row: Row) => void; actionLabel?: string; label: string
}) {
  return (
    <div className="admin-table-scroll" tabIndex={0} role="region" aria-label={label}>
      <table>
        <thead><tr>{columns.map(([name]) => <th key={name} scope="col">{name}</th>)}{action && <th scope="col">{actionLabel}</th>}</tr></thead>
        <tbody>
          {rows.map((row, index) => <tr key={String(row.transactionKey ?? row.id ?? index)}>
            {columns.map(([name, field, style]) => (
              <td key={name} className={style === 'money' ? 'admin-number' : undefined}>
                {style === 'status' ? <span className="admin-badge" data-status={row[field]}>{display(row[field + 'Label'] ?? row[field])}</span>
                  : style === 'compensation' && typeof row[field] === 'boolean'
                    ? <span className="admin-badge" data-compensation={row[field]}>{row[field] ? '대상' : '비대상'}</span>
                    : display(row[field], style)}
              </td>
            ))}
            {action && <td><button type="button" onClick={() => action(row)}>{actionLabel}</button></td>}
          </tr>)}
          {!rows.length && <tr><td colSpan={columns.length + Number(Boolean(action))} className="admin-empty">조회된 내역이 없습니다.</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

export function PagedTable({ endpoint, params = '', columns, label, action, actionLabel, maxSize = 50 }: {
  endpoint: string; params?: string; columns: Column[]; label: string
  action?: (row: Row) => void; actionLabel?: string; maxSize?: number
}) {
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const query = useAdminQuery<Page>(`${endpoint}?page=${page}&size=${size}${params ? '&' + params : ''}`)
  const data = Array.isArray(query.data?.content) ? query.data : undefined
  return (
    <section className="admin-panel">
      <div className="admin-toolbar">
        <span>{data ? `전체 ${numberFormat.format(data.totalElements)}건` : label}</span>
        <label>페이지당 건수 <select value={size} onChange={(event) => { setSize(Number(event.target.value)); setPage(0) }}>
          {[10, 20, 50, 100].filter((option) => option <= maxSize).map((option) => <option key={option} value={option}>{option}건</option>)}
        </select></label>
        <button type="button" onClick={query.reload}>새로고침</button>
      </div>
      {data ? <>
        <AdminTable columns={columns} rows={data.content} label={label} action={action} actionLabel={actionLabel} />
        <div className="admin-toolbar admin-pagination">
          <button type="button" disabled={data.number <= 0} onClick={() => setPage(data.number - 1)}>이전</button>
          <span>{data.totalPages ? data.number + 1 : 0} / {data.totalPages} 페이지</span>
          <button type="button" disabled={data.number + 1 >= data.totalPages} onClick={() => setPage(data.number + 1)}>다음</button>
        </div>
      </> : <QueryStatus error={query.error ?? (query.data ? '목록 응답 형식을 확인해 주세요.' : undefined)} reload={query.reload} />}
    </section>
  )
}

export function AdminDialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog ref={ref} className="admin-dialog" aria-label={title} onClose={onClose}>
      <div className="admin-toolbar"><h2>{title}</h2><button type="button" onClick={() => ref.current?.close()}>닫기</button></div>
      {children}
    </dialog>
  )
}

export function DetailFields({ row, columns }: { row: Row; columns: Column[] }) {
  return <dl className="admin-detail-fields">{columns.map(([label, key, style]) => (
    <div key={label}><dt>{label}</dt><dd>{display(row[key + 'Label'] ?? row[key], style)}</dd></div>
  ))}</dl>
}
