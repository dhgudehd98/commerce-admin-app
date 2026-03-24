// types/auction/Auction.ts

export interface AuctionListResponseDto {
  id: number
  productId: number
  name: string
  brandName: string
  imgURL: string
  startPrice: number
  currentPrice: number
  startDate: string
  endDate: string
  auctionStatus: 'PENDING' | 'PROGRESS' | 'CLOSED'
  auctionResultId: number | null
}

export interface AuctionListPageResponseDto {
  content: AuctionListResponseDto[]
  totalPages: number
  totalElements: number
  number: number
}