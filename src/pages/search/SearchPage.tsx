// react
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
// api
import { autoCompletionApi, rankingApi } from '../../api/search/Search'
// type
import type { AutoCompletionDto, RankingDto } from '../../types/search/Search'
// css
import '../../css/search/SearchPage.css'

function SearchPage() {
  const navigate = useNavigate()

  const [keyword, setKeyword] = useState('')
  const [suggestions, setSuggestions] = useState<AutoCompletionDto[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [isListOpen, setIsListOpen] = useState(false)
  const [rankings, setRankings] = useState<RankingDto[]>([])

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const searchWrapperRef = useRef<HTMLDivElement>(null)

  // 자동완성
  const renderSuggestions = async (query: string) => {
    const q = query.trim()
    if (!q) { closeList(); return }

    try {
      const data = await autoCompletionApi(q)
      const list = Array.isArray(data) ? data : []
      if (!list.length) { closeList(); return }
      setSuggestions(list)
      setActiveIndex(-1)
      setIsListOpen(true)
    } catch (e) {
      console.error('자동완성 오류:', e)
      closeList()
    }
  }

  const closeList = () => {
    setIsListOpen(false)
    setSuggestions([])
    setActiveIndex(-1)
  }

  const selectItem = (index: number) => {
    if (suggestions[index]) {
      setKeyword(suggestions[index].name)
      closeList()
      doSearch(suggestions[index].name)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setKeyword(val)
    if (debounceTimer.current) clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => renderSuggestions(val), 300)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex(prev => Math.min(prev + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex(prev => Math.max(prev - 1, 0))
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0) selectItem(activeIndex)
      else doSearch(keyword)
    } else if (e.key === 'Escape') {
      closeList()
    }
  }

  const doSearch = (q?: string) => {
    const query = (q ?? keyword).trim()
    if (!query) return
    navigate(`/search/result?keyword=${encodeURIComponent(query)}`)
  }

  // 날씨 배너
  const handleWeatherSearch = () => {
    // TODO: 날씨 기반 상품 목록 페이지로 이동
    navigate('/search/result?weather=true')
  }

  const handleWeatherTagSearch = (tag: string) => {
    navigate(`/search/result?keyword=${encodeURIComponent(tag)}`)
  }

  // 인기 검색어
  const loadRanking = async () => {
    try {
      const data = await rankingApi()
      setRankings(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error('랭킹 오류:', e)
      setRankings([])
    }
  }

  const searchByRanking = (brandName: string) => {
    setKeyword(brandName)
    doSearch(brandName)
  }

  // 외부 클릭 시 자동완성 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target as Node)) {
        closeList()
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  useEffect(() => {
    loadRanking()
    const interval = setInterval(loadRanking, 60000)
    return () => clearInterval(interval)
  }, [])

  // 자동완성 하이라이트
  const highlight = (text: string, query: string) => {
    if (!query) return text
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const parts = text.split(new RegExp(`(${escaped})`, 'gi'))
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase()
        ? <em key={i}>{part}</em>
        : part
    )
  }

  return (
    <div className="search-page">
      {/* NAV */}
      <nav className="search-nav">
        <a href="/" className="search-nav-logo">MARKET<span>.</span></a>
        <div className="search-nav-right">
          <a href="/" className="search-nav-link">전체 상품</a>
          <a href="/auction/list" className="search-nav-link">경매</a>
        </div>
      </nav>

      <main className="search-main">
        {/* 검색창 */}
        <div className="search-wrapper" ref={searchWrapperRef}>
          <div className="search-box">
            <svg className="search-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="상품명 / 브랜드명 검색"
              autoComplete="off"
              value={keyword}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
            />
            <button className="search-btn" onClick={() => doSearch()}>검색</button>
          </div>

          {/* 자동완성 */}
          {isListOpen && suggestions.length > 0 && (
            <ul className="autocomplete-list open">
              {suggestions.map((item, i) => (
                <li
                  key={i}
                  className={`autocomplete-item ${activeIndex === i ? 'active' : ''}`}
                  onMouseDown={() => selectItem(i)}
                >
                  {item.imageUrl ? (
                    <img className="brand-image" src={item.imageUrl} alt={item.name} />
                  ) : (
                    <div className="brand-image-placeholder">
                      {item.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="item-text">{highlight(item.name, keyword)}</span>
                  <span className="item-label">브랜드</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 날씨 배너 */}
        <div className="weather-section">
          <div className="weather-banner" onClick={handleWeatherSearch}>
            <div className="weather-banner-left">
              <div className="weather-icon-box">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="4" fill="currentColor" />
                  <path
                    d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className="weather-banner-text">
                <span className="weather-subtitle">지금 날씨에 딱 맞는 아이템</span>
                <span className="weather-title">지금 날씨에 맞는 상품 보기</span>
              </div>
            </div>
            <svg className="weather-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
          
        </div>

        {/* 인기 검색어 */}
        <div className="ranking-wrapper">
          <div className="ranking-header">
            <div className="dot" />
            <span>인기 검색어</span>
          </div>
          <ul className="ranking-list">
            {rankings.map((item, i) => (
              <li
                key={i}
                className="ranking-item"
                onClick={() => searchByRanking(item.brandName)}
              >
                <span className="rank-num">{i + 1}</span>
                <span className="rank-name">{item.brandName}</span>
                {item.rankNew === 'New'
                  ? <span className="rank-new">NEW</span>
                  : <span className="rank-dash">-</span>
                }
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  )
}

export default SearchPage