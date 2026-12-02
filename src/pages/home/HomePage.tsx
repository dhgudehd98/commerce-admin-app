import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { ProductCategory } from '../../api/product/category'
import StorefrontSession from '../auth/StorefrontSession'
import './HomePage.css'

const categories: { label: string; image: string; code?: ProductCategory }[] = [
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

const recommendations = [
  { brand: 'Court Archive', name: '코트 로우 스니커즈', price: 89000, image: 'ivory-sneaker' },
  { brand: 'Baseline Studio', name: '클래식 크루넥 스웨트셔츠', price: 69000, image: 'navy-sweatshirt' },
  { brand: 'Form Supply', name: '스트레이트 트라우저', price: 79000, image: 'charcoal-pants' },
  { brand: 'Field Standard', name: '필드 셸 재킷', price: 129000, image: 'olive-jacket' },
  { brand: 'Warm Goods', name: '리브드 니트 비니', price: 29000, image: 'orange-beanie' },
  { brand: 'Form Supply', name: '나일론 크로스백', price: 59000, image: 'nylon-bag' },
  { brand: 'Court Archive', name: '스웨이드 로우 스니커즈', price: 99000, image: 'suede-sneaker' },
  { brand: 'Warm Goods', name: '크림 라운드넥 니트', price: 75000, image: 'cream-knit' },
  { brand: 'Baseline Studio', name: '라이트 워시 스트레이트 데님', price: 85000, image: 'blue-jeans' },
  { brand: 'Field Standard', name: '퀼티드 숏 패딩', price: 159000, image: 'black-puffer' },
]

const pageSize = 5
const pageCount = Math.ceil(recommendations.length / pageSize)
const priceFormatter = new Intl.NumberFormat('ko-KR')

export default function HomePage() {
  const [page, setPage] = useState(0)

  return (
    <div className="storefront">
      <header className="storefront-header">
        <div className="storefront-width storefront-header-inner">
          <a className="storefront-brand" href="/" aria-label="AI Commerce 홈">AI<span>Commerce</span></a>
          <nav aria-label="고객 메뉴">
            <a href="#categories">카테고리</a>
            <StorefrontSession />
          </nav>
        </div>
      </header>

      <main className="storefront-width storefront-main">
        <section className="storefront-hero" aria-labelledby="storefront-title">
          <div className="storefront-hero-copy">
            <p>겨울 컬렉션</p>
            <h1 id="storefront-title">겨울의<br />새로운 기본.</h1>
            <a href="#categories">카테고리 보기 <span aria-hidden="true">↗</span></a>
          </div>
          <img src="/storefront/winter-editorial.webp" alt="모스 그린 재킷과 아이보리 스니커즈를 배치한 겨울 컬렉션" fetchPriority="high" />
        </section>

        <section id="categories" className="storefront-categories" aria-label="상품 카테고리">
          <ul>
            {categories.map(({ label, image, code }) => {
              const tile = (
                <>
                  <img src={`/storefront/catalog/${image}.webp`} alt="" width="144" height="144" />
                  <span>{label}</span>
                </>
              )
              return (
                <li key={label}>
                  {code ? (
                    <Link to={`/product/category/${code}`} aria-label={code === 'HAT' ? '비니 및 모자 상품 보기' : undefined}>
                      {tile}
                    </Link>
                  ) : tile}
                </li>
              )
            })}
          </ul>
        </section>

        <section className="storefront-recommendations" aria-labelledby="recommendations-title">
          <div className="storefront-section-head">
            <h2 id="recommendations-title">추천 상품</h2>
            <div className="storefront-pagination">
              <button type="button" aria-label="이전 추천 상품" aria-controls="recommendation-slides" disabled={page === 0} onClick={() => setPage(page - 1)}>‹</button>
              <span aria-live="polite" aria-atomic="true">{page + 1} / {pageCount}</span>
              <button type="button" aria-label="다음 추천 상품" aria-controls="recommendation-slides" disabled={page === pageCount - 1} onClick={() => setPage(page + 1)}>›</button>
            </div>
          </div>

          <div className="storefront-slider" id="recommendation-slides">
            <div className="storefront-track" style={{ transform: `translateX(-${page * 100}%)` }}>
              {Array.from({ length: pageCount }, (_, index) => (
                <ul className="storefront-grid" key={index} aria-hidden={index !== page}>
                  {recommendations.slice(index * pageSize, (index + 1) * pageSize).map((product) => (
                    <li key={product.image}>
                      <img src={`/storefront/catalog/${product.image}.webp`} alt="" width="320" height="320" loading="lazy" />
                      <div className="storefront-product">
                        <p>{product.brand}</p>
                        <h3>{product.name}</h3>
                        <strong>{priceFormatter.format(product.price)}원</strong>
                      </div>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
