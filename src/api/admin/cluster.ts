import { api } from '../../api'

export interface ClusterPage<T> {
  content: T[]
  number: number
  size: number
  numberOfElements: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
  empty: boolean
}

export interface ClusterEvaluation {
  id: number
  executionId: number
  status: 'RUNNING' | 'COMPLETED' | 'FAILED'
  fromAt: string
  toAt: string
  members: number | null
  sourceMembers: number | null
  purchases: number | null
  model: string | null
  runs: number | null
  elbowK: number | null
  bestSilhouetteK: number | null
  bestAriK: number | null
  failureType: string | null
}

export interface ClusterScore {
  k: number
  successfulRuns: number
  seed: number
  loss: number
  reduction: number | null
  silhouette: number | null
  ari: number | null
  minMembers: number
  maxMembers: number
}

export interface ClusterDistribution {
  id: number
  members: number
  similarity: number
  loss: number
  categories: Record<string, number>
}

export interface ClusterEvaluationDetail {
  run: ClusterEvaluation
  scores: ClusterScore[]
  clusters: Record<string, ClusterDistribution[]>
}

export interface ClusterSelection {
  k: number
  reason: string
}

export interface ClusterConfig extends ClusterSelection {
  id: number
  evaluationId: number
  seed: number
  runs: number
  adminId: number
  createdAt: string
}

const basePath = '/api/admin/clusters'

async function fetchPage<T>(path: string, page: number, signal?: AbortSignal) {
  const { data } = await api.get<ClusterPage<T>>(path, { params: { page }, signal })
  if (!Array.isArray(data?.content)) throw new Error('군집 이력 응답 형식이 올바르지 않습니다.')
  return data
}

export function fetchClusterEvaluations(page = 0, signal?: AbortSignal) {
  return fetchPage<ClusterEvaluation>(`${basePath}/evaluations`, page, signal)
}

export async function fetchClusterEvaluation(evaluationId: number, signal?: AbortSignal) {
  const { data } = await api.get<ClusterEvaluationDetail>(`${basePath}/evaluations/${evaluationId}`, { signal })
  if (data?.run?.id !== evaluationId || !Array.isArray(data.scores) || !data.clusters) {
    throw new Error('군집 평가 상세 응답 형식이 올바르지 않습니다.')
  }
  return data
}

export async function saveClusterConfig(evaluationId: number, selection: ClusterSelection) {
  const { k } = selection
  const reason = selection.reason.trim()
  if (!Number.isInteger(k) || k < 2 || !reason || reason.length > 500) {
    throw new Error('K는 2 이상인 정수이고 선택 사유는 1~500자여야 합니다.')
  }
  const { data } = await api.post<ClusterConfig>(`${basePath}/evaluations/${evaluationId}/config`, { k, reason })
  if (data?.evaluationId !== evaluationId || data.k !== k) {
    throw new Error('저장 결과를 확인할 수 없습니다. K 선택 이력을 확인해 주세요.')
  }
  return data
}

export function fetchClusterConfigs(page = 0, signal?: AbortSignal) {
  return fetchPage<ClusterConfig>(`${basePath}/configs`, page, signal)
}
