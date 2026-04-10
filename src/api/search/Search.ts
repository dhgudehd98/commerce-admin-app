// api/search/Search.ts
import { api } from '../../api'
import type { ProductListResponseDto } from '../../types/product/Product'
import type { AutoCompletionDto, RankingDto } from '../../types/search/Search'


// 자동완성
export const autoCompletionApi = async (prefix: string): Promise<AutoCompletionDto[]> => {
  const { data } = await api.get<AutoCompletionDto[]>('/search/autoCompletion', {
    params: { prefix }
  })
  return data
}

// 인기 검색어 랭킹
export const rankingApi = async (): Promise<RankingDto[]> => {
  const { data } = await api.get<RankingDto[]>('/search/ranking')
  return data
}


// 상품 검색어 
export const searchByKeywordApi = async (keyword: string): Promise<ProductListResponseDto[]> => {
  const { data } = await api.get<ProductListResponseDto[]>('/search/result', {
    params: { keyword }
  })
  return data
}

//날씨 기반 상품 추천 
export const searchByWeatherApi = async (keyword : string): Promise<ProductListResponseDto[]> => {
  const {data} = await api.get<ProductListResponseDto[]>('/search/weather')
  return data;
}

