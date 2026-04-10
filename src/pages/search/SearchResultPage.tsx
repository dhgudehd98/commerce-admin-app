// react
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
// api
import { searchByKeywordApi, searchByWeatherApi  } from '../../api/search/Search'
// type
import type { ProductListResponseDto } from '../../types/product/Product'
// css
import '../../css/search/SearchResultPage.css'

function SearchResultPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const keyword = searchParams.get('keyword') ?? ''
  const isWeather = searchParams.get('weather') === 'true' 

  const [products, setProducts] = useState<ProductListResponseDto[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
  const fetchResults = async () => {
    setLoading(true)
    try {
      let data

      if (isWeather) {
        // 날씨 기반 상품 조회
        data = await searchByWeatherApi('')
      } else {
        // 기존 키워드 검색
        if (!keyword) {
          alert('검색어를 입력해주세요.')
          setLoading(false)
          return
        }
        data = await searchByKeywordApi(keyword)
      }

      setProducts(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error('검색 결과 조회 실패', e)
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  fetchResults()
}, [keyword, isWeather]) // isWeather 의존성 추가

  return (
    <div>
      {/* NAV */}
      <nav className="search-result-nav">
        <a href="/" className="search-result-nav-logo">MARKET<span>.</span></a>
        <div className="search-result-nav-right">
          <a href="/search" className="search-result-nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none"
              viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            검색하기
          </a>
          <a href="/" className="search-result-nav-link">전체 상품</a>
        </div>
      </nav>

      <main className="search-result-main">
        {/* 페이지 헤더 */}
        <div className="search-result-page-header">
          <div>
            <h1 className="search-result-page-title">SEARCH<span>.</span></h1>
            <p className="search-result-meta">
              "<strong>{isWeather ? '지금 날씨에 맞는 상품' : keyword}</strong>" 검색 결과
              &nbsp;·&nbsp;
              <strong>{products.length}</strong>개
            </p>
          </div>
          <button className="search-result-back-btn" onClick={() => navigate('/search')}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none"
              viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            돌아가기
          </button>
        </div>

        {loading && (
          <p style={{ textAlign: 'center', padding: '40px', color: '#999990' }}>로딩 중...</p>
        )}

        {/* 상품 그리드 */}
        {!loading && products.length > 0 && (
          <div className="search-result-product-grid">
            {products.map((product) => (
              <div
                key={product.id}
                className="search-result-product-card"
                onClick={() => navigate(`/product?productId=${product.id}`)}
              >
                <div className="search-result-card-image-wrap">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="search-result-card-image"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="search-result-card-image-placeholder">📦</div>
                  )}
                  {product.auctionStatus === 'PROGRESS' && (
                    <span className="status-badge progress">경매 진행중</span>
                  )}
                  {product.auctionStatus === 'PENDING' && (
                    <span className="status-badge pending">경매 예정</span>
                  )}
                  {product.auctionStatus === 'CLOSED' && (
                    <span className="status-badge closed">경매 마감</span>
                  )}
                </div>
                <div className="search-result-card-body">
                  <div className="search-result-card-brand">{product.brand}</div>
                  <div className="search-result-card-name">{product.name}</div>
                  <div className="search-result-card-footer">
                    <span className="search-result-card-price">
                      {product.price.toLocaleString()}원
                    </span>
                    <div className="search-result-card-arrow">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none"
                        viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 검색 결과 없을 때 */}
        {!loading && products.length === 0 && (
          <div className="search-result-empty">
            <div className="search-result-empty-icon">🔍</div>
            <p className="search-result-empty-keyword">"{keyword}"</p>
            <p>검색 결과가 없어요</p>
          </div>
        )}
      </main>
    </div>
  )
}

export default SearchResultPage