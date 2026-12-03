import { api } from '../../api'

export const searchSorts = {
  RELEVANCE: '관련도순',
  LATEST: '최신순',
  PRICE_ASC: '낮은 가격순',
  PRICE_DESC: '높은 가격순',
}

export type SearchSort = keyof typeof searchSorts

export interface SearchProduct {
  productVariantId: number
  productVariantName: string
  brandName: string
  price: number
  thumbnailUrl: string | null
  score: number | null
}

interface BrandSuggestion {
  brandId: number
  brandName: string
  imageUrl?: string | null
}

interface Ranking {
  keyword: string
  keywordRank: string
}

export async function fetchSearchProducts(keyword: string, sort: SearchSort, cursor: SearchProduct | null, signal: AbortSignal) {
  const { data } = await api.get<SearchProduct[]>('/api/search', {
    signal,
    params: {
      keyword,
      sort,
      lastId: cursor?.productVariantId,
      lastScore: sort === 'RELEVANCE' ? cursor?.score : undefined,
      lastPrice: sort === 'PRICE_ASC' || sort === 'PRICE_DESC' ? cursor?.price : undefined,
    },
  })
  if (!Array.isArray(data)) throw new Error('Invalid search response')
  return data
}

export async function fetchBrandSuggestions(prefix: string, signal: AbortSignal) {
  const { data } = await api.get<BrandSuggestion[]>('/api/search/autoCompletion', { params: { prefix }, signal })
  return Array.isArray(data) ? data : []
}

export async function fetchRanking(signal: AbortSignal) {
  const { data } = await api.get<Ranking[]>('/api/search/ranking', { signal })
  return Array.isArray(data) ? data : []
}

export async function fetchWeatherProducts(signal: AbortSignal) {
  const { data } = await api.get<SearchProduct[]>('/api/search/weather', { signal })
  return Array.isArray(data) ? data : []
}
