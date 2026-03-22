export interface AutoCompletionDto {
  id :string
  name: string
  imageUrl?: string
}
 
// 인기 검색어 랭킹 응답
export interface RankingDto {
  brandName: string
  rankNew: string  // 'New' 또는 '-'
}