// 상품 리스트 ResponseDto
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

// 상품 등록 RequestDto
export interface RegisterProductRequestDto{
    productName: string
    brandId: number
    brandName:string
    category:string
    description:string
    price:number
    isAuction:boolean
    auctionStartDate:string // LocalDate
    auctionEndDate:string // LocalDate
}

// 상품 등록 ResponseDto
export interface RegisterProductResponseDto{
  result: string
  message: string
}

// 상품 등록 LLM 응답 ResponseDto
export interface LLMResponseDto{
  productName : string 
  brandName : string
  description : string
}

// 상품 상세 정보 
export interface ProductDetailResponseDto{
  id : number
  name : string // 상품명
  brand: string  // 상품 브랜드명 
  description : string 
  price : number
  imageUrl : string
  wishListSize : number
}

export interface WishListResponseDto{
  isWished : boolean
  wishListSize: number
}