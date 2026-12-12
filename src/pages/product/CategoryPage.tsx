import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  fetchCategoryProducts,
  isProductCategory,
  type CategoryProduct,
  type CategorySort,
  type CategorySelection,
} from '../../api/product/category'
import '../home/HomePage.css'
import { storefrontCategories, storefrontSubCategories } from './storefrontCategories'
import './CategoryPage.css'

const pageSize = 10
const priceFormatter = new Intl.NumberFormat('ko-KR')

function ProductImage({ product }: { product: CategoryProduct }) {
  const [failed, setFailed] = useState(false)
  if (!product.imageUrl || failed) {
    return <div className="category-placeholder" role="img" aria-label="상품 이미지 없음">이미지 없음</div>
  }
  return <img src={product.imageUrl} alt={product.variantName} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
}

function CategoryResults({ category, sort, subCategory }: {
  category: CategorySelection
  sort: CategorySort
  subCategory?: string
}) {
  const [products, setProducts] = useState<CategoryProduct[]>([])
  const [cursor, setCursor] = useState<CategoryProduct | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [hasMore, setHasMore] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchCategoryProducts(category, sort, cursor, controller.signal, subCategory)
      .then((result) => {
        if (controller.signal.aborted) return
        setProducts((previous) => cursor ? [...previous, ...result] : result)
        setHasMore(result.length === pageSize && result.at(-1)?.variantId !== cursor?.variantId)
        setStatus('ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error')
      })

    return () => controller.abort()
  }, [category, sort, cursor, attempt, subCategory])

  useEffect(() => {
    const element = sentinel.current
    const lastProduct = products.at(-1)
    if (status !== 'ready' || !hasMore || !element || !lastProduct) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      observer.disconnect()
      setStatus('loading')
      setCursor(lastProduct)
    }, { rootMargin: '0px 0px 240px 0px' })

    observer.observe(element)
    return () => observer.disconnect()
  }, [status, hasMore, products])

  return (
    <div aria-busy={status === 'loading'}>
      {products.length > 0 && (
        <ul className="storefront-grid category-grid">
          {products.map((product) => (
            <li key={product.variantId}>
              <Link className="category-product-link" to={`/product/detail/${product.variantId}`}>
                <ProductImage product={product} />
                <div className="storefront-product">
                  <p>{product.brandName}</p>
                  <h3>{product.variantName}</h3>
                  <strong>{priceFormatter.format(product.price)}원</strong>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {status === 'loading' && <p role="status">상품을 불러오는 중이에요.</p>}
      {status === 'ready' && products.length === 0 && <p role="status">판매 중인 상품이 없어요.</p>}
      {status === 'error' && (
        <div className="category-actions">
          <p role="alert">상품을 불러오지 못했어요.</p>
          <button type="button" onClick={() => { setStatus('loading'); setAttempt(attempt + 1) }}>다시 시도</button>
        </div>
      )}
      {hasMore && <div ref={sentinel} className="category-sentinel" aria-hidden="true" />}
    </div>
  )
}

export default function CategoryPage() {
  const { category = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const sort = params.get('sort') === 'price' ? 'price' : 'default'
  const subCategories = isProductCategory(category) ? storefrontSubCategories[category] ?? [] : []
  const subCategory = subCategories.find(({ code }) => code === params.get('subCategory'))?.code

  function selectSubCategory(code?: string) {
    if (code === subCategory) return
    const next = new URLSearchParams(params)
    if (code) next.set('subCategory', code)
    else next.delete('subCategory')
    setParams(next)
  }

  return (
    <div className="storefront">
      <main className="storefront-width storefront-main">
        {category === 'ALL' || isProductCategory(category) ? (
          <>
            <nav className="category-tabs" aria-label="상품 카테고리">
              <Link to="/product/category/ALL" aria-current={category === 'ALL' ? 'page' : undefined}>전체</Link>
              {storefrontCategories.filter(({ label }) => label !== '지금 인기').map(({ code, label }) => (
                code ? (
                  <Link key={label} to={`/product/category/${code}`} aria-current={code === category ? 'page' : undefined}>{label}</Link>
                ) : (
                  <span key={label} className="category-tab-unavailable">{label}</span>
                )
              ))}
            </nav>
            {subCategories.length > 0 && (
              <ul className="subcategory-strip" aria-label="서브 카테고리">
                {subCategories.map(({ code, label, imageUrl }) => (
                  <li key={code}>
                    <button type="button" aria-pressed={code === subCategory} onClick={() => selectSubCategory(code)}>
                      <img src={imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" />
                      <span>{label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="category-heading">
              {subCategory && (
                <button type="button" className="subcategory-clear" onClick={() => selectSubCategory()}>
                  전체 보기
                </button>
              )}
              <label className="storefront-sort">정렬 <select value={sort} onChange={(event) => {
                const next = new URLSearchParams(params)
                if (event.target.value === 'price') next.set('sort', 'price')
                else next.delete('sort')
                setParams(next)
              }}>
                <option value="default">기본순</option>
                <option value="price">높은 가격순</option>
              </select></label>
            </div>
            <CategoryResults
              key={`${category}:${sort}:${subCategory ?? ''}`}
              category={category}
              sort={sort}
              subCategory={subCategory}
            />
          </>
        ) : <h1>카테고리를 찾을 수 없어요.</h1>}
      </main>
    </div>
  )
}
