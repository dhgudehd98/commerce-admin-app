import { api } from '../../api'
import type 
{ ProductPageResponseDto, RegisterProductRequestDto, RegisterProductResponseDto} 
from '../../types/product/Product'

// 상품 출력
export const getProductListApi = async (
  page: number = 0,
  sort?: string
): Promise<ProductPageResponseDto> => {
  const { data } = await api.get<ProductPageResponseDto>('/product/list', {
    params: { page, sort }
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

