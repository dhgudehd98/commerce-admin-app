import { api } from '../../api'
import type 
{ ProductPageResponseDto,
  ProductListResponseDto,
  RegisterProductRequestDto, 
  RegisterProductResponseDto, 
  LLMResponseDto, 
  ProductDetailResponseDto,
  WishListResponseDto
} 
from '../../types/product/Product'

// 상품 출력
// export const getProductListApi = async (
//   page: number = 0,
//   sort?: string
// ): Promise<ProductPageResponseDto> => {
//   const { data } = await api.get<ProductPageResponseDto>('/product/list', {
//     params: { page, sort }
//   })
//   return data
// }
export const getProductListApi = async (
  lastId?: number,
  sort?: string
): Promise<ProductListResponseDto[]> => {
  const { data } = await api.get<ProductListResponseDto[]>('/product/list', {
    params: { lastId, sort }
  })
  return data
}

// 상품 등록 요청 
export const RegistProductApi = async (
  body: RegisterProductRequestDto,
  image: File
): Promise<RegisterProductResponseDto> => {
  const formData = new FormData()
  formData.append('data', new Blob([JSON.stringify(body)], { type: 'application/json' }))
  formData.append('image', image)

  const { data } = await api.post<RegisterProductResponseDto>('/product/regist', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return data
}

export const LLMProductApi = async(
  image : File
) : Promise<LLMResponseDto> => {
  const formData = new FormData()
  formData.append('image', image)

  const { data } = await api.post<LLMResponseDto>('/product/ai', formData, {
    headers : { 'Content-Type' : 'multipart/form-data'},
    timeout : 60000
  })

  return data
}

// 상품 상세 조회
export const GetProductDetailApi = async (id: number): Promise<ProductDetailResponseDto> => {
  const { data } = await api.get<ProductDetailResponseDto>('/product/detail', {
    params: { productId: id }
  })
  return data
}
 
// 위시리스트 토글
export const WishListApi = async (id: number): Promise<WishListResponseDto> => {
  const { data } = await api.post<WishListResponseDto>(`/product/wishList`, null, {
    params : { productId : id}
  })
  return data
}