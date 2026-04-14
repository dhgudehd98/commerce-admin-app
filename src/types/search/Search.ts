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

// 상품 검색시 상품 데이터 출력 
export interface SearchResultResponseDto{
  id: number
  name: string
  brand: string
  description: string
  price: number
  imageUrl: string
  wishListSize: number
  auctionStatus: string
  score : number
}
