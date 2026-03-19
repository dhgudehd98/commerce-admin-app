import { api } from '../../api'
import type { ProductPageResponseDto } from '../../types/product/Product'

export const getProductListApi = async (
  page: number = 0,
  sort?: string
): Promise<ProductPageResponseDto> => {
  const { data } = await api.get<ProductPageResponseDto>('/product/list', {
    params: { page, sort }
  })
  return data
}