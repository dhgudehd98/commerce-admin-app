// react
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
// api
import { searchByWeatherApi, searchKeywordNoOffsetApi } from '../../api/search/Search'
// type
import type { SearchResultResponseDto } from '../../types/search/Search'
// css
import '../../css/search/SearchResultPage.css'

function SearchResultPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const keyword = searchParams.get('keyword') ?? ''
  const isWeather = searchParams.get('weather') === 'true'

  const [products, setProducts] = useState<SearchResultResponseDto[]>([])
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)

  const lastScoreRef = useRef<number | undefined>(undefined)
  const lastIdRef = useRef<number | undefined>(undefined)

  const fetchResults = async (lastScore?: number, lastId?: number) => {
    if (loading || !hasMore) return
    setLoading(true)
    try {
      let data: SearchResultResponseDto[]

      if (isWeather) {
        data = await searchByWeatherApi('')
        setProducts(data)
        setHasMore(false)
        return
      }

      if (!keyword) {
        alert('검색어를 입력해주세요.')
        return
      }

      data = await searchKeywordNoOffsetApi(keyword, lastScore, lastId)

      if (!Array.isArray(data) || data.length === 0) {
        setHasMore(false)
        return
      }

      setProducts(prev => lastScore === undefined ? data : [...prev, ...data])

      // 마지막 상품의 score, id 저장
      const last = data[data.length - 1]
      lastScoreRef.current = last.score
      lastIdRef.current = last.id

      if (data.length < 10) setHasMore(false)

    } catch (e) {
      console.error('검색 결과 조회 실패', e)
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  // keyword / isWeather 변경 시 초기화
  useEffect(() => {
    lastScoreRef.current = undefined
    lastIdRef.current = undefined
    setProducts([])
    setHasMore(true)
    fetchResults(undefined, undefined)
  }, [keyword, isWeather])

  // 스크롤 감지
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 300
        && !loading
        && hasMore
      ) {
        fetchResults(lastScoreRef.current, lastIdRef.current)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [loading, hasMore])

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

        {/* 상품 그리드 */}
        {products.length > 0 && (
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

        {/* 로딩 */}
        {loading && (
          <p style={{ textAlign: 'center', padding: '40px', color: '#999990' }}>로딩 중...</p>
        )}

        {/* 검색 결과 없을 때 */}
        {!loading && products.length === 0 && (
          <div className="search-result-empty">
            <div className="search-result-empty-icon">🔍</div>
            <p className="search-result-empty-keyword">"{keyword}"</p>
            <p>검색 결과가 없어요</p>
          </div>
        )}

        {/* 마지막 페이지 */}
        {!hasMore && products.length > 0 && (
          <p style={{ textAlign: 'center', padding: '20px', color: '#999990', fontSize: '0.85rem' }}>
            모든 검색 결과를 불러왔어요
          </p>
        )}
      </main>
    </div>
  )
}

export default SearchResultPage