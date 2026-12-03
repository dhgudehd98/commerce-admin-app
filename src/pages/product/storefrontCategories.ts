import type { ProductCategory } from '../../api/product/category'

export const storefrontCategories: { label: string; image: string; code?: ProductCategory }[] = [
  { label: '지금 인기', image: 'graphic-long-sleeve' },
  { label: '신발', code: 'SHOES', image: 'ivory-sneaker' },
  { label: '상의', code: 'CONSULTATION', image: 'navy-sweatshirt' },
  { label: '하의', code: 'BOTTOMS', image: 'charcoal-pants' },
  { label: '아우터', code: 'OUTER', image: 'olive-jacket' },
  { label: '바람막이', image: 'track-windbreaker' },
  { label: '숏패딩', image: 'black-puffer' },
  { label: '경량패딩', image: 'light-puffer' },
  { label: '부츠', image: 'lace-up-boot' },
  { label: '스니커즈', image: 'suede-sneaker' },
  { label: '겨울 슬리퍼', image: 'suede-slipper' },
  { label: '니트', image: 'knit-cardigan' },
  { label: '데님', image: 'blue-jeans' },
  { label: '가방', image: 'nylon-bag' },
  { label: '액세서리', code: 'ACCESSORIES', image: 'wool-scarf' },
  { label: '비니', code: 'HAT', image: 'orange-beanie' },
]
