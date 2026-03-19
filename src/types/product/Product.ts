export interface ProductListResponseDto {
  id: number
  name: string
  brand: string
  description: string
  price: number
  imageUrl: string
  wishListSize: number
  auctionStatus: string
}

export interface ProductPageResponseDto {
  content: ProductListResponseDto[]
  totalPages: number
  totalElements: number
  number: number  
}