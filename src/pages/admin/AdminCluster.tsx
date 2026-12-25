import { useEffect, useState, type FormEvent } from 'react'
import { isAxiosError } from 'axios'
import {
  fetchClusterConfigs, fetchClusterEvaluation, fetchClusterEvaluations, saveClusterConfig,
  type ClusterEvaluationDetail, type ClusterPage,
} from '../../api/admin/cluster'
import { useAuthStore } from '../../api/store/authStore'
import { AdminTable, DetailFields, QueryStatus } from './AdminUi'
import { display, type Column } from './adminData'
import ClusterComparison from './ClusterComparison'

const runs: Column[] = [
  ['평가 ID', 'id'], ['상태', 'status', 'status'], ['집계 시작', 'fromAt', 'time'],
  ['집계 종료', 'toAt', 'time'], ['참여 회원', 'members'], ['엘보우 K', 'elbowK'],
  ['실루엣 K', 'bestSilhouetteK'], ['ARI K', 'bestAriK'], ['실패 유형', 'failureType'],
]
const configs: Column[] = [
  ['설정 ID', 'id'], ['평가 ID', 'evaluationId'], ['K', 'k'], ['선택 사유', 'reason'],
  ['저장 시각', 'createdAt', 'time'], ['관리자 ID', 'adminId'], ['시드', 'seed'], ['시도 횟수', 'runs'],
]

function errorText(error: unknown) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message
    return typeof message === 'string' ? message : '요청을 처리하지 못했습니다.'
  }
  return error instanceof Error ? error.message : '요청을 처리하지 못했습니다.'
}

function useClusterQuery<T>(load: (id: number, signal: AbortSignal) => Promise<T>, id: number) {
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState<{ id: number; version: number; data?: T; error?: string }>()
  useEffect(() => {
    const controller = new AbortController()
    load(id, controller.signal).then(data => {
      if (!controller.signal.aborted) setResult({ id, version, data })
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ id, version, error: errorText(error) })
    })
    return () => controller.abort()
  }, [load, id, version])
  return {
    ...(result?.id === id && result.version === version ? result : {}),
    reload: () => setVersion(v => v + 1),
  }
}

function History<T extends { id: number; evaluationId?: number }>({ title, columns, load, open, busy }: {
  title: string
  columns: Column[]
  load: (page: number, signal: AbortSignal) => Promise<ClusterPage<T>>
  open: (id: number) => void
  busy: boolean
}) {
  const [page, setPage] = useState(0)
  const { data, error, reload } = useClusterQuery(load, page)
  return (
    <section className="admin-panel cluster-history">
      <div className="admin-toolbar">
        <h2>{title}</h2>
        {data && <span>전체 {display(data.totalElements)}건</span>}
        <button onClick={reload}>새로고침</button>
      </div>
      {data ? <>
        <AdminTable columns={columns} rows={data.content.map(row => ({ ...row }))} label={title}
          actionLabel="평가 상세" action={busy ? undefined : row => open(Number(row.evaluationId ?? row.id))} />
        {data.totalPages > 1 && <div className="admin-toolbar admin-pagination">
          <button disabled={data.first} onClick={() => setPage(page - 1)}>이전</button>
          <span>{page + 1} / {data.totalPages} 페이지</span>
          <button disabled={data.last} onClick={() => setPage(page + 1)}>다음</button>
        </div>}
      </> : <QueryStatus error={error} reload={reload} />}
    </section>
  )
}

function Selection({ detail, busy, setBusy, onSaved }: {
  detail: ClusterEvaluationDetail
  busy: boolean
  setBusy: (value: boolean) => void
  onSaved: () => void
}) {
  const [k, setK] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')
  const options = detail.scores.filter(s => s.k >= 2 && s.successfulRuns > 0 && s.minMembers > 0)
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy || !k || !reason.trim()) return
    setBusy(true)
    setError('')
    setSaved('')
    try {
      const config = await saveClusterConfig(detail.run.id, { k: Number(k), reason })
      setSaved(`평가 #${config.evaluationId}의 K=${config.k} 선택을 저장했습니다.`)
      setK('')
      setReason('')
      onSaved()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="admin-panel cluster-form" onSubmit={submit}>
      <h2>학습용 K 선택</h2>
      <p>집계 기간이 일치하는 다음 학습 배치에 적용됩니다. 현재 서비스 모델은 유지됩니다.</p>
      {options.length ? <>
        <div className="admin-toolbar">
          <label>군집 수 K
            <select required disabled={busy} value={k} onChange={e => setK(e.target.value)}>
              <option value="">선택하세요</option>
              {options.map(s => <option key={s.k}>{s.k}</option>)}
            </select>
          </label>
          <button className="admin-primary" disabled={busy || !k || !reason.trim()}>{busy ? '저장 중…' : '선택 저장'}</button>
        </div>
        <label>선택 사유 ({reason.length}/500)
          <textarea required rows={3} maxLength={500} disabled={busy} value={reason} onChange={e => setReason(e.target.value)} />
        </label>
      </> : <p>선택 가능한 K가 없습니다. K가 2 이상이고 유효한 실행이 있으며 모든 군집에 회원이 있어야 합니다.</p>}
      {error && <p role="alert">{error}</p>}
      {saved && <p role="status">{saved}</p>}
    </form>
  )
}

function Evaluation({ id, onSaved, busy, setBusy }: {
  id: number; onSaved: () => void; busy: boolean; setBusy: (value: boolean) => void
}) {
  const { data, error, reload } = useClusterQuery(fetchClusterEvaluation, id)
  if (!data) return <QueryStatus error={error} reload={reload} />
  const { run, scores } = data
  return <>
    <section className="admin-panel">
      <div className="admin-toolbar">
        <h2>평가 #{id} · {run.status}</h2>
        <button disabled={busy} onClick={reload}>상세 새로고침</button>
      </div>
      <DetailFields row={{ ...run }} columns={[
        ['실행 ID', 'executionId'], ['집계 시작', 'fromAt', 'time'], ['집계 종료', 'toAt', 'time'],
        ['집계 회원', 'sourceMembers'], ['참여 회원', 'members'], ['구매 항목', 'purchases'],
        ['모델', 'model'], ['K별 시도', 'runs'],
      ]} />
    </section>
    {run.status === 'COMPLETED' && scores.length > 0 ? <>
      <ClusterComparison detail={data} />
      <Selection detail={data} busy={busy} setBusy={setBusy} onSaved={onSaved} />
    </> : <p role="status" className="admin-message">
      {run.status === 'FAILED' ? `평가 실패 · ${run.failureType ?? '원인 미상'}`
        : run.status === 'RUNNING' ? '평가가 진행 중입니다.' : '평가 점수가 없습니다.'}
    </p>}
  </>
}

export default function AdminCluster() {
  const ready = useAuthStore(state => state.sessionReady)
  const [id, setId] = useState<number>()
  const [version, setVersion] = useState(0)
  const [busy, setBusy] = useState(false)
  function open(value: number) {
    setId(value)
    const detail = document.getElementById('cluster-detail')
    detail?.focus({ preventScroll: true })
    detail?.scrollIntoView({ block: 'start' })
  }
  if (!ready) return <p role="status">불러오는 중…</p>
  return <>
    <header><h1>회원 군집 평가</h1><p>평가 상세에서 K별 손실과 구매 분포를 비교하고 학습에 사용할 군집 수를 선택하세요. 시각은 한국 시간(KST) 기준입니다.</p></header>
    <History title="평가 실행 이력" columns={runs} load={fetchClusterEvaluations} open={open} busy={busy} />
    <div id="cluster-detail" tabIndex={-1}>
      {id != null && <Evaluation key={id} id={id} busy={busy} setBusy={setBusy} onSaved={() => setVersion(v => v + 1)} />}
    </div>
    <History key={version} title="K 선택 이력" columns={configs} load={fetchClusterConfigs} open={open} busy={busy} />
  </>
}
