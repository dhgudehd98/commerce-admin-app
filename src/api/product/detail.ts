import { api } from '../../api'

export interface ProductOption {
  optionId: number
  size: string
  price: number
  purchasable: boolean
}

export interface ProductDetail {
  productId: number
  variantId: number
  productName: string
  description: string | null
  category: string
  modelNumber: string
  color: string
  status: 'ON_SALE' | 'SOLD_OUT'
  price: number
  brand: { brandId: number; brandName: string; imageUrl: string | null }
  images: { imageUrl: string; imageType: string; displayOrder: number }[]
  otherVariants: { variantId: number; color: string; imageUrl: string | null }[]
  options: ProductOption[]
  reviewSummary: { count: number; averageRating: number | null }
  reviews: { reviewId: number; rating: number; content: string; purchasedSize: string | null; createdAt: string }[]
}

export async function fetchProductDetail(variantId: string, signal: AbortSignal) {
  const { data } = await api.get<ProductDetail>(`/api/product/detail/${variantId}`, {
    signal,
    timeout: 10000,
  })
  if (!data || String(data.variantId) !== variantId) throw new Error('Invalid product detail')
  return data
}
