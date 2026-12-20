import { useState } from 'react'
import type { ClusterEvaluationDetail } from '../../api/admin/cluster'
import { display } from './adminData'

type Props = { detail: ClusterEvaluationDetail }

function LossChart({ detail: { scores, run } }: Props) {
  const first = scores[0].k
  const range = scores[scores.length - 1].k - first
  const max = Math.max(...scores.map(s => s.loss)) || 1
  const x = (k: number) => range ? 80 + (k - first) / range * 640 : 400
  const y = (loss: number) => 190 - loss / max * 160
  return (
    <div className="admin-table-scroll">
      <svg className="cluster-chart" viewBox="0 0 760 235" role="img" aria-label="군집 수 K별 손실 곡선. 주황색은 엘보우 후보이며 수치는 아래 표에 있습니다.">
        {[0, .25, .5, .75, 1].map(ratio => (
          <g key={ratio}>
            <line x1="80" x2="720" y1={y(max * ratio)} y2={y(max * ratio)} stroke="#e1e5eb" />
            <text x="70" y={y(max * ratio) + 4} textAnchor="end">{display(max * ratio)}</text>
          </g>
        ))}
        <polyline points={scores.map(s => `${x(s.k)},${y(s.loss)}`).join(' ')} stroke="#175cd3" strokeWidth="2.5" fill="none" />
        {scores.map(({ k, loss }, index) => (
          <g key={k}>
            <circle cx={x(k)} cy={y(loss)} r={k === run.elbowK ? 6 : 4} fill={k === run.elbowK ? '#c2410c' : '#175cd3'}>
              <title>K={k} · 손실 {loss}</title>
            </circle>
            {index % Math.ceil(scores.length / 16) === 0 && <text x={x(k)} y="214" textAnchor="middle">{k}</text>}
          </g>
        ))}
        <text x="743" y="214">K</text>
      </svg>
    </div>
  )
}

function Heatmap({ detail, initial, label, categories }: Props & { initial: number; label: string; categories: string[] }) {
  const [k, setK] = useState(initial)
  const groups = detail.clusters[k] ?? []
  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <label>{label}
          <select value={k} onChange={e => setK(Number(e.target.value))}>
            {detail.scores.map(s => <option key={s.k} value={s.k}>K = {s.k}</option>)}
          </select>
        </label>
      </div>
      {groups.length ? <div className="admin-table-scroll" tabIndex={0} role="region" aria-label={label}>
        <table>
          <thead><tr><th>소분류</th>{groups.map(g => <th key={g.id}>군집 {g.id}</th>)}</tr></thead>
          <tbody>
            <tr><th>회원 수</th>{groups.map(g => <td key={g.id}>{display(g.members)}명</td>)}</tr>
            <tr><th>평균 유사도</th>{groups.map(g => <td key={g.id}>{g.similarity.toFixed(4)}</td>)}</tr>
            <tr><th>평균 손실</th>{groups.map(g => <td key={g.id}>{g.loss.toFixed(4)}</td>)}</tr>
            {categories.map(code => <tr key={code}>
              <th scope="row">{code}</th>
              {groups.map(g => {
                const count = g.categories[code] ?? 0
                const ratio = g.members ? count / g.members : 0
                return <td key={g.id} title={`${count} / ${g.members}명`}
                  style={{ backgroundColor: `rgb(23 92 211 / ${ratio * .58})`, color: '#101828' }}>
                  {display(count)}명 <small>{(ratio * 100).toFixed(1)}%</small>
                </td>
              })}
            </tr>)}
          </tbody>
        </table>
      </div> : <p className="admin-message">군집 분포가 없습니다.</p>}
    </div>
  )
}

export default function ClusterComparison({ detail }: Props) {
  const { scores, run, clusters } = detail
  const candidates = [
    { label: '엘보우', k: run.elbowK },
    { label: '최고 실루엣', k: run.bestSilhouetteK },
    { label: '최고 ARI', k: run.bestAriK },
  ]
  const keys = scores.map(s => s.k)
  const choices = candidates.map(c => c.k).filter((k): k is number => k != null && keys.includes(k))
  const left = choices[0] ?? keys[0]
  const right = [...choices, ...keys].find(k => k !== left) ?? left
  const categories = [...new Set(Object.values(clusters).flatMap(groups => groups.flatMap(g => Object.keys(g.categories))))].sort()
  return <>
    <section className="admin-panel">
      <div className="admin-toolbar">
        <h2>K별 손실 곡선</h2>
        {candidates.map(c => <span key={c.label} className="admin-badge">{c.label} K = {display(c.k)}</span>)}
      </div>
      <LossChart detail={detail} />
      <div className="admin-toolbar"><h2>평가 지표 비교</h2></div>
      <div className="admin-table-scroll" role="region" aria-label="평가 지표 비교" tabIndex={0}>
        <table className="cluster-scores">
          <thead><tr>{['K', '유효 실행', '시드', '손실', '감소율', '실루엣', 'ARI', '최소 인원', '최대 인원'].map(t => <th key={t}>{t}</th>)}</tr></thead>
          <tbody>{scores.map(s => <tr key={s.k}>
            <th scope="row">{s.k}</th>
            <td>{s.successfulRuns} / {display(run.runs)}</td><td>{s.seed}</td>
            <td className={s.k === run.elbowK ? 'cluster-best' : ''}>{s.loss.toFixed(4)}</td>
            <td>{s.reduction == null ? '—' : s.reduction.toFixed(2) + '%'}</td>
            <td className={s.k === run.bestSilhouetteK ? 'cluster-best' : ''}>{s.silhouette?.toFixed(4) ?? '—'}</td>
            <td className={s.k === run.bestAriK ? 'cluster-best' : ''}>{s.ari?.toFixed(4) ?? '—'}</td>
            <td>{display(s.minMembers)}</td><td>{display(s.maxMembers)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>
    <section>
      <h2>군집별 구매 분포 비교</h2>
      <p>군집 내 소분류별 구매 회원 비율이 높을수록 파란색이 진해집니다.</p>
      <div className="admin-detail-grid cluster-maps">
        <Heatmap detail={detail} initial={left} label="비교 A" categories={categories} />
        <Heatmap detail={detail} initial={right} label="비교 B" categories={categories} />
      </div>
    </section>
  </>
}
