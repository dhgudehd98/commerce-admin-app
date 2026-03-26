// react
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
// api
import { AuctionListApi } from '../../api/auction/Auction'
// type
import type { AuctionListResponseDto } from '../../types/auction/Auction'
// css
import '../../css/auction/AuctionPage.css'

function AuctionPage() {
  const navigate = useNavigate()

  const [auctions, setAuctions] = useState<AuctionListResponseDto[]>([])
  const [sort, setSort] = useState<string | undefined>(undefined)
  const [status, setStatus] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const lastIdRef = useRef<number | undefined>(undefined)

  const fetchAuctions = async (lastId?: number) => {
    if (loading || !hasMore) return
    setLoading(true)
    try {
      const data = await AuctionListApi(lastId, sort, status ?? undefined)
      if (data.length === 0) {
        setHasMore(false)
        return
      }
      setAuctions(prev => lastId === undefined ? data : [...prev, ...data])
      lastIdRef.current = data[data.length - 1].id
      if (data.length < 10) setHasMore(false)
    } catch (e) {
      console.error('경매 목록 조회 실패', e)
    } finally {
      setLoading(false)
    }
  }

  // 정렬 / 상태 변경 시 초기화
  useEffect(() => {
    lastIdRef.current = undefined
    setAuctions([])
    setHasMore(true)
    fetchAuctions(undefined)
  }, [sort, status])

  // 스크롤 감지
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 300
        && !loading
        && hasMore
      ) {
        fetchAuctions(lastIdRef.current)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [loading, hasMore])

  const handleTabClick = (s: string | null) => {
    setStatus(s)
  }

  const handleSort = (newSort: string | undefined) => {
    setSort(newSort)
  }

  const getStatusBadge = (auctionStatus: string) => {
    if (auctionStatus === 'PENDING') return <span className="auction-status-badge pending">경매 예정</span>
    if (auctionStatus === 'PROGRESS') return <span className="auction-status-badge progress">진행중</span>
    if (auctionStatus === 'CLOSED') return <span className="auction-status-badge closed">마감</span>
    return null
  }

  const getPrice = (auction: AuctionListResponseDto) => {
    return auction.auctionStatus === 'PENDING'
      ? auction.startPrice
      : auction.currentPrice
  }

  const getPriceLabel = (auctionStatus: string) => {
    return auctionStatus === 'PENDING' ? '시작가' : '현재가'
  }

  const getDate = (auction: AuctionListResponseDto) => {
    const startDate = auction.startDate?.slice(5, 10).replace('-', '.')
    const endDate = auction.endDate?.slice(5, 10).replace('-', '.')
    return { startDate, endDate }
  }

  return (
    <div>
      <main className="auction-main">
        {/* 페이지 헤더 */}
        <div className="auction-page-header">
          <h1 className="auction-page-title">AUCTION</h1>
          <div className="tab-wrapper">
            <button className="tab-btn" onClick={() => navigate('/')}>상품</button>
            <button className="tab-btn active" onClick={() => navigate('/auction')}>경매</button>
          </div>

          <div className="sort-wrapper">
            <span className="sort-label">정렬</span>
            <button
              className={`sort-btn ${sort === undefined ? 'active' : ''}`}
              onClick={() => handleSort(undefined)}
            >기본</button>
            <button
              className={`sort-btn ${sort === 'currentPrice' ? 'active' : ''}`}
              onClick={() => handleSort('currentPrice')}
            >현재가</button>
            <button
              className={`sort-btn ${sort === 'startDate' ? 'active' : ''}`}
              onClick={() => handleSort('startDate')}
            >시작일</button>
            <button
              className={`sort-btn ${sort === 'endDate' ? 'active' : ''}`}
              onClick={() => handleSort('endDate')}
            >마감일</button>
          </div>
        </div>

        {/* 탭 */}
        <div className="auction-tab-wrapper">
          <button
            className={`auction-tab-btn ${status === null ? 'active' : ''}`}
            onClick={() => handleTabClick(null)}
          >
            <span className="dot" /> 전체
          </button>
          <button
            className={`auction-tab-btn pending-tab ${status === 'PENDING' ? 'active' : ''}`}
            onClick={() => handleTabClick('PENDING')}
          >
            <span className="dot" /> 경매 예정
          </button>
          <button
            className={`auction-tab-btn progress-tab ${status === 'PROGRESS' ? 'active' : ''}`}
            onClick={() => handleTabClick('PROGRESS')}
          >
            <span className="dot" /> 경매 진행중
          </button>
          <button
            className={`auction-tab-btn closed-tab ${status === 'CLOSED' ? 'active' : ''}`}
            onClick={() => handleTabClick('CLOSED')}
          >
            <span className="dot" /> 경매 마감
          </button>
        </div>

        {/* 경매 그리드 */}
        {auctions.length > 0 && (
          <div className="auction-grid">
            {auctions.map((auction) => (
              <div
                key={auction.id}
                className="auction-card"
                onClick={() => navigate(`/auction?auctionId=${auction.id}`)}
              >
                <div className="auction-card-image-wrap">
                  {auction.imgURL ? (
                    <img
                      src={auction.imgURL}
                      alt={auction.name}
                      className="auction-card-image"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="auction-card-image-placeholder">📦</div>
                  )}
                  {getStatusBadge(auction.auctionStatus)}
                </div>
                <div className="auction-card-body">
                  <div className="auction-card-brand">{auction.brandName}</div>
                  <div className="auction-card-name">{auction.name}</div>
                  <div className="auction-card-price-row">
                    <span className="auction-card-price-label">
                      {getPriceLabel(auction.auctionStatus)}
                    </span>
                    <span className="auction-card-price">
                      {getPrice(auction).toLocaleString()}원
                    </span>
                  </div>
                  <div className="auction-card-date-row">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span className="auction-card-date">시작: {getDate(auction).startDate}</span>
                      <span className="auction-card-date">마감: {getDate(auction).endDate}</span>
                    </div>
                    <div className="auction-card-arrow">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none"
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

        {/* 빈 상태 */}
        {!loading && auctions.length === 0 && (
          <div className="auction-empty">
            <div className="auction-empty-icon">🔨</div>
            <p>등록된 경매가 없어요</p>
          </div>
        )}

        {/* 마지막 페이지 */}
        {!hasMore && auctions.length > 0 && (
          <p style={{ textAlign: 'center', padding: '20px', color: '#999990', fontSize: '0.85rem' }}>
            모든 경매를 불러왔어요
          </p>
        )}
      </main>
    </div>
  )
}

export default AuctionPage