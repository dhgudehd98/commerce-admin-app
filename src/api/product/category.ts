import axios from 'axios'

export const categoryLabels = {
  SHOES: '신발',
  CONSULTATION: '상의',
  BOTTOMS: '하의',
  OUTER: '아우터',
  ACCESSORIES: '액세서리',
  HAT: '모자',
}

export type ProductCategory = keyof typeof categoryLabels
export type CategorySort = 'default' | 'price'
export type CategorySelection = ProductCategory | 'ALL'

export interface CategoryProduct {
  variantId: number
  variantName: string
  brandId: number
  brandName: string
  price: number
  imageUrl: string | null
}

type CategoryProductResponse = Omit<CategoryProduct, 'imageUrl'> & {
  imageUrl?: string | null
  imgUrl?: string | null
}

export function isProductCategory(value: string): value is ProductCategory {
  return Object.hasOwn(categoryLabels, value)
}

export async function fetchCategoryProducts(
  category: CategorySelection,
  sort: CategorySort,
  cursor: CategoryProduct | null,
  signal: AbortSignal,
  subCategory?: string,
) {
  const { data } = await axios.get<CategoryProductResponse[]>(`/api/product/category/${category}`, {
    params: {
      sort: sort === 'price' ? sort : undefined,
      subCategory,
      lastId: cursor?.variantId,
      lastPrice: sort === 'price' ? cursor?.price : undefined,
    },
    signal,
    timeout: 10000,
  })
  if (!Array.isArray(data)) throw new Error('Invalid category response')
  return data.map(({ imageUrl, imgUrl, ...product }) => ({
    ...product,
    imageUrl: imageUrl?.trim() || imgUrl?.trim() || null,
  }))
}
 