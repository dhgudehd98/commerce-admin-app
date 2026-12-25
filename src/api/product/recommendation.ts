import { api } from '../../api'
import type { CategoryProduct } from './category'

export interface RecommendedProduct extends CategoryProduct {
  productId: number
  ranking: number
}

export async function fetchRecommendations(signal: AbortSignal) {
  const { data } = await api.get<RecommendedProduct[]>('/api/recommend', { signal })
  if (!Array.isArray(data)) throw new Error('Invalid recommendation response')
  return data
}
