import { Recommendations } from './Recommendations'
import { Link } from 'react-router-dom'
import { homeCategoryTiles } from '../product/storefrontCategories'
import './HomePage.css'

export default function HomePage() {
  return (
    <div className="storefront">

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
            {homeCategoryTiles.map(({ label, image, imageUrl, to }) => {
              const fallbackImage = `/storefront/catalog/${image}.webp`
              const tile = (
                <>
                  <img
                    src={imageUrl ?? fallbackImage}
                    alt=""
                    width="144"
                    height="144"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={({ currentTarget }) => {
                      if (currentTarget.getAttribute('src') !== fallbackImage) currentTarget.src = fallbackImage
                    }}
                  />
                  <span>{label}</span>
                </>
              )
              return (
                <li key={label}>
                  {to ? (
                    <Link to={to}>
                      {tile}
                    </Link>
                  ) : tile}
                </li>
              )
            })}
          </ul>
        </section>

        <Recommendations />
      </main>
    </div>
  )
}
