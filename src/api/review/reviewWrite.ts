import { api } from '../../api'

export type FitEvaluation = 'SMALL' | 'TRUE_TO_SIZE' | 'LARGE'
export type FitPreference = 'REGULAR' | 'RELAXED' | 'OVERSIZED'

interface ReviewRequest {
  rating: number
  content: string
  heightCm: number | null
  weightKg: number | null
  fitEvaluation: FitEvaluation
  fitPreference: FitPreference | null
}

export async function createReview(orderItemId: number, request: ReviewRequest) {
  const { data } = await api.post<{ result: string; message: string }>(
    `/api/review/${orderItemId}`, request,
  )
  if (data.result !== 'Y') throw new Error(data.message || '리뷰를 등록하지 못했어요.')
}
