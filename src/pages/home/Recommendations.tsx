import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchRecommendations, type RecommendedProduct } from '../../api/product/recommendation'
import { useAuthStore } from '../../api/store/authStore'

const pageSize = 5
const priceFormatter = new Intl.NumberFormat('ko-KR')

function RecommendationCard({ product }: { product: RecommendedProduct }) {
  const [failed, setFailed] = useState(false)
  return (
    <li>
      <Link className="recommendation-card" to={`/product/detail/${product.variantId}`}>
        <div className="recommendation-image">
          {product.imageUrl && !failed ? (
            <img src={product.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
          ) : '이미지 없음'}
          <span>{product.ranking}위</span>
        </div>
        <div className="storefront-product">
          <p>{product.brandName}</p>
          <h3>{product.variantName}</h3>
          <strong>{priceFormatter.format(product.price)}원</strong>
        </div>
      </Link>
    </li>
  )
}

function RecommendationList({ title }: { title: string }) {
  const [products, setProducts] = useState<RecommendedProduct[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [page, setPage] = useState(0)
  const pageCount = Math.ceil(products.length / pageSize)

  useEffect(() => {
    const controller = new AbortController()
    fetchRecommendations(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        setProducts(result)
        setStatus('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error')
      })
    return () => controller.abort()
  }, [attempt])

  if (status === 'loading') return <p role="status">{title}을 불러오는 중이에요.</p>
  if (status === 'error') return (
    <div className="recommendation-message" role="alert">
      {title}을 불러오지 못했어요.
      <button type="button" onClick={() => {
        setStatus('loading')
        setAttempt(attempt + 1)
      }}>다시 시도</button>
    </div>
  )
  if (!products.length) return (
    <div className="recommendation-message" role="status">
      지금은 {title}이 없어요.
      <Link to="/product/category/ALL">전체 상품 보기</Link>
    </div>
  )

  return (
    <>
      {pageCount > 1 && (
        <div className="storefront-pagination">
          <button type="button" aria-label={`이전 ${title}`} aria-controls="recommendation-slides" disabled={page === 0} onClick={() => setPage(page - 1)}>‹</button>
          <span aria-live="polite" aria-atomic="true">{page + 1} / {pageCount}</span>
          <button type="button" aria-label={`다음 ${title}`} aria-controls="recommendation-slides" disabled={page === pageCount - 1} onClick={() => setPage(page + 1)}>›</button>
        </div>
      )}
      <ul className="storefront-grid" id="recommendation-slides">
        {products.slice(page * pageSize, (page + 1) * pageSize).map(product => (
          <RecommendationCard key={product.variantId} product={product} />
        ))}
      </ul>
    </>
  )
}

export function Recommendations() {
  const { sessionReady, accessToken } = useAuthStore()
  if (!sessionReady) return null
  const title = accessToken ? '추천 상품' : '전체 인기 상품'
  return (
    <section className="storefront-recommendations" aria-labelledby="recommendations-title">
      <h2 id="recommendations-title">{title}</h2>
      <RecommendationList key={accessToken ? 'member' : 'guest'} title={title} />
    </section>
  )
}
