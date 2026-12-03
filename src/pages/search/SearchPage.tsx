import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  fetchBrandSuggestions, fetchRanking, fetchSearchProducts, fetchWeatherProducts,
  searchSorts, type SearchProduct, type SearchSort,
} from '../../api/search/search'
import StorefrontHeader from '../../components/StorefrontHeader'
import '../home/HomePage.css'
import './SearchPage.css'

const money = new Intl.NumberFormat('ko-KR')
const recentKey = 'storefront.recent-searches'
const featured = [
  ['스니커즈', 'ivory-sneaker'],
  ['가방', 'nylon-bag'],
  ['니트', 'cream-knit'],
  ['패딩', 'black-puffer'],
  ['청바지', 'blue-jeans'],
]

function readRecent(): string[] {
  try {
    const items: unknown = JSON.parse(localStorage.getItem(recentKey) ?? '[]')
    return Array.isArray(items) ? items.filter((item): item is string => typeof item === 'string').slice(0, 10) : []
  } catch {
    return []
  }
}

function ProductImage({ product }: { product: SearchProduct }) {
  const [failed, setFailed] = useState(false)
  return product.thumbnailUrl && !failed
    ? <img src={product.thumbnailUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
    : <span className="search-missing-image">이미지 없음</span>
}

function ProductGrid({ products }: { products: SearchProduct[] }) {
  return (
    <ul className="search-products">
      {products.map((product) => (
        <li key={product.productVariantId}>
          <Link to={`/product/detail/${product.productVariantId}`}>
            <div className="search-product-image"><ProductImage product={product} /></div>
            <div className="storefront-product">
              <p>{product.brandName}</p>
              <h3>{product.productVariantName}</h3>
              <strong>{money.format(product.price)}원</strong>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function SearchResults({ keyword, sort }: { keyword: string; sort: SearchSort }) {
  const [products, setProducts] = useState<SearchProduct[]>([])
  const [cursor, setCursor] = useState<SearchProduct | null>(null)
  const [next, setNext] = useState<SearchProduct | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  const sentinel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchSearchProducts(keyword, sort, cursor, controller.signal).then((rows) => {
      if (controller.signal.aborted) return
      setProducts((previous) => [...new Map([...previous, ...rows].map((row) => [row.productVariantId, row])).values()])
      const last = rows.at(-1)
      setNext(last && last.productVariantId !== cursor?.productVariantId &&
        (sort !== 'RELEVANCE' || last.score != null) ? last : null)
      setStatus('ready')
    }).catch(() => {
      if (!controller.signal.aborted) setStatus('error')
    })
    return () => controller.abort()
  }, [keyword, sort, cursor, attempt])

  useEffect(() => {
    if (status !== 'ready' || !next || !sentinel.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      observer.disconnect()
      setStatus('loading')
      setCursor(next)
    }, { rootMargin: '0px 0px 240px 0px' })
    observer.observe(sentinel.current)
    return () => observer.disconnect()
  }, [next, status])

  return (
    <div>
      {products.length > 0 && <ProductGrid products={products} />}
      {status === 'loading' && <p className="search-state" role="status">상품을 불러오는 중이에요.</p>}
      {status === 'ready' && products.length === 0 && <p className="search-state">검색 결과가 없어요.</p>}
      {status === 'error' && (
        <div className="search-state">
          <p role="alert">검색 결과를 불러오지 못했어요.</p>
          <button type="button" onClick={() => {
            setStatus('loading')
            setAttempt((value) => value + 1)
          }}>다시 시도</button>
        </div>
      )}
      {next && <div ref={sentinel} className="search-sentinel" aria-hidden="true" />}
    </div>
  )
}

function DiscoverSearch({ onSearch, recent, onUpdateRecent }: {
  onSearch: (keyword: string) => void
  recent: string[]
  onUpdateRecent: (items: string[]) => void
}) {
  const [ranking, setRanking] = useState<Awaited<ReturnType<typeof fetchRanking>> | null>(null)
  const [weather, setWeather] = useState<SearchProduct[] | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    void fetchRanking(controller.signal).then((items) => {
      if (!controller.signal.aborted) setRanking(items)
    }).catch(() => {
      if (!controller.signal.aborted) setRanking([])
    })
    void fetchWeatherProducts(controller.signal).then((items) => {
      if (!controller.signal.aborted) setWeather(items)
    }).catch(() => {
      if (!controller.signal.aborted) setWeather([])
    })
    return () => controller.abort()
  }, [])

  return (
    <>
      <section className="search-section" aria-labelledby="search-recent">
        <div className="search-section-heading">
          <h2 id="search-recent">최근 검색어</h2>
          {recent.length > 0 && <button type="button" onClick={() => onUpdateRecent([])}>전체 삭제</button>}
        </div>
        {recent.length ? (
          <ul className="search-recent">
            {recent.map((term) => (
              <li key={term}>
                <button type="button" onClick={() => onSearch(term)}>{term}</button>
                <button type="button" aria-label={`${term} 검색 기록 삭제`} onClick={() => onUpdateRecent(recent.filter((item) => item !== term))}>×</button>
              </li>
            ))}
          </ul>
        ) : <p className="search-muted">최근 검색어가 없어요.</p>}
      </section>
      <section className="search-section" aria-labelledby="search-weather">
        <h2 id="search-weather">{weather?.length ? '오늘 날씨에 어울리는 상품' : '추천 검색'}</h2>
        <ul className={weather?.length ? 'search-featured search-featured--weather' : 'search-featured'}>
          {weather?.length ? weather.slice(0, 5).map((product) => (
            <li key={product.productVariantId}>
              <Link to={`/product/detail/${product.productVariantId}`}>
                <div className="search-featured-image"><ProductImage product={product} /></div>
                <span>{product.productVariantName}</span>
              </Link>
            </li>
          )) : featured.map(([term, image]) => (
            <li key={term}>
              <button type="button" onClick={() => onSearch(term)}>
                <div className="search-featured-image"><img src={`/storefront/catalog/${image}.webp`} alt="" /></div>
                <span>{term}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="search-section" aria-labelledby="search-ranking">
        <h2 id="search-ranking">인기 검색어</h2>
        {ranking?.length ? (
          <ol className="search-ranking">
            {ranking.slice(0, 20).map(({ keyword }, index) => (
              <li key={keyword}><button type="button" onClick={() => onSearch(keyword)}><strong>{index + 1}</strong>{keyword}</button></li>
            ))}
          </ol>
        ) : <p className="search-muted">{ranking ? '표시할 인기 검색어가 없어요.' : '인기 검색어를 불러오는 중이에요.'}</p>}
      </section>
    </>
  )
}

function SearchForm({ query, editing, onQueryChange, onSearch }: {
  query: string
  editing: boolean
  onQueryChange: (query: string) => void
  onSearch: (keyword: string) => void
}) {
  const [suggestions, setSuggestions] = useState<{ prefix: string; items: Awaited<ReturnType<typeof fetchBrandSuggestions>> } | null>(null)
  const prefix = query.trim()

  useEffect(() => {
    if (!prefix || !editing) return
    const controller = new AbortController()
    const timeout = window.setTimeout(() => {
      void fetchBrandSuggestions(prefix, controller.signal).then((items) => {
        if (!controller.signal.aborted) setSuggestions({ prefix, items })
      }).catch(() => {
        if (!controller.signal.aborted) setSuggestions(null)
      })
    }, 220)
    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [prefix, editing])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(prefix)
  }

  return (
    <div className="search-form-area">
      <form role="search" className="search-form" onSubmit={submit}>
        <input aria-label="브랜드 또는 상품 검색" placeholder="브랜드, 상품 검색" value={query}
          onChange={(event) => onQueryChange(event.target.value)} />
      </form>
      {editing && prefix && (
        <ul className="search-suggestions" aria-label="검색 제안">
          {suggestions?.prefix === prefix && suggestions.items.map(({ brandId, brandName, imageUrl }) => (
            <li key={brandId}>
              <button type="button" onClick={() => onSearch(brandName)}>
                {imageUrl
                  ? <img className="search-suggestion-icon" src={imageUrl} alt="" />
                  : <span className="search-suggestion-icon" aria-hidden="true">⌕</span>}
                <strong>{brandName}</strong>
              </button>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => onSearch(prefix)}>
              <span className="search-suggestion-icon" aria-hidden="true">⌕</span>
              {prefix}
            </button>
          </li>
        </ul>
      )}
    </div>
  )
}

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const [recent, setRecent] = useState(readRecent)
  const keyword = (params.get('keyword') ?? '').trim()
  const [draft, setDraft] = useState<{ keyword: string; value: string } | null>(null)
  const query = draft?.keyword === keyword ? draft.value : keyword
  const editing = draft?.keyword === keyword
  const sortParam = params.get('sort') ?? ''
  const sort: SearchSort = Object.hasOwn(searchSorts, sortParam) ? sortParam as SearchSort : 'RELEVANCE'

  function updateRecent(items: string[]) {
    setRecent(items)
    try {
      localStorage.setItem(recentKey, JSON.stringify(items))
    } catch {
      // Search history remains available for the current page session.
    }
  }

  function search(value: string) {
    setDraft(null)
    if (value) updateRecent([value, ...recent.filter((item) => item !== value)].slice(0, 10))
    setParams(value ? { keyword: value } : {})
  }

  return (
    <div className="storefront search-storefront">
      <StorefrontHeader />
      <main className={`storefront-width storefront-main search-page${!editing && keyword ? ' search-page--results' : ''}`}>
        <SearchForm query={query} editing={editing} onQueryChange={(value) => setDraft({ keyword, value })} onSearch={search} />
        {editing && query.trim() ? null : !editing && keyword ? (
          <section className="search-section" aria-labelledby="search-results">
            <div className="storefront-section-head">
              <h2 id="search-results">‘{keyword}’ 검색 결과</h2>
              <label className="storefront-sort">정렬 <select value={sort} onChange={(event) => setParams({ keyword, sort: event.target.value })}>
                {Object.entries(searchSorts).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select></label>
            </div>
            <SearchResults key={JSON.stringify([keyword, sort])} keyword={keyword} sort={sort} />
          </section>
        ) : <DiscoverSearch onSearch={search} recent={recent} onUpdateRecent={updateRecent} />}
      </main>
    </div>
  )
}
