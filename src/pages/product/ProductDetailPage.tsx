import { isAxiosError } from 'axios'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { categoryLabels, isProductCategory } from '../../api/product/category'
import { fetchProductDetail, type ProductDetail, type ProductOption } from '../../api/product/detail'
import '../home/HomePage.css'
import StorefrontSession from '../auth/StorefrontSession'
import './ProductDetailPage.css'

const numberFormat = new Intl.NumberFormat('ko-KR')
const won = (price: number) => `${numberFormat.format(price)}원`

function DetailImage({ src, alt }: { src?: string | null; alt: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <span className="detail-image-placeholder">이미지 없음</span>
  return <img src={src} alt={alt} referrerPolicy="no-referrer" onError={() => setFailed(true)} />
}

const deliveryOptions = [
  { id: 'express', label: '빠른배송', estimate: '1~2영업일', fee: 5000 },
  { id: 'standard', label: '일반배송', estimate: '3~5영업일', fee: 0 },
  { id: 'international', label: '해외배송', estimate: '6~10영업일', fee: 9000 },
]

function SizeDialog({ product, imageUrl, selected, onSelect, onClose }: {
  product: ProductDetail
  imageUrl?: string
  selected: ProductOption | null
  onSelect: (option: ProductOption) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [deliveryId, setDeliveryId] = useState('express')
  const [cartMessage, setCartMessage] = useState('')
  const delivery = deliveryOptions.find((option) => option.id === deliveryId) ?? deliveryOptions[0]

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])

  return (
    <dialog ref={dialog} className="detail-dialog" aria-labelledby="size-title" onClose={onClose}>
      <div className="detail-dialog-heading">
        <h2 id="size-title">사이즈 선택</h2>
        <button type="button" aria-label="사이즈 선택 닫기" onClick={() => dialog.current?.close()}>×</button>
      </div>
      <div className="detail-dialog-product">
        <div className="detail-dialog-image"><DetailImage src={imageUrl} alt="" /></div>
        <div className="detail-dialog-product-copy">
          <strong>{product.productName}</strong>
          <span>{product.brand.brandName}{product.modelNumber && ` · ${product.modelNumber}`}</span>
        </div>
      </div>
      <fieldset aria-label="구매할 사이즈">
        {product.options.map((option) => (
          <label key={option.optionId} className="detail-option">
            <input
              type="radio"
              name="product-size"
              disabled={!option.purchasable}
              checked={selected?.optionId === option.optionId}
              onChange={() => {
                onSelect(option)
                setCartMessage('')
              }}
            />
            <span className="detail-option-size">{option.size}</span>
            <span className="detail-option-price">{option.purchasable ? won(option.price) : '품절'}</span>
          </label>
        ))}
      </fieldset>
      {selected && (
        <div className="detail-purchase-panel">
          <fieldset className="detail-deliveries">
            <legend>배송 선택 <small>샘플</small></legend>
            {deliveryOptions.map((option) => (
              <label className="detail-delivery" key={option.id}>
                <input type="radio" name="delivery" checked={delivery.id === option.id} onChange={() => {
                  setDeliveryId(option.id)
                  setCartMessage('')
                }} />
                <span><strong>{option.label}</strong><small>{option.estimate}</small></span>
                <strong>{won(selected.price + option.fee)}</strong>
              </label>
            ))}
          </fieldset>
          <div className="detail-purchase-summary" role="status">
            <span>{selected.size} · {delivery.label} 예상 합계</span>
            <strong>{won(selected.price + delivery.fee)}</strong>
          </div>
          {cartMessage && <p className="detail-cart-message" role="status">{cartMessage}</p>}
          <div className="detail-purchase-actions">
            <button className="detail-buy detail-cart-button" type="button" onClick={() => {
              setCartMessage(`샘플 장바구니에 ${selected.size} · ${delivery.label} 옵션을 담았어요.`)
            }}>장바구니 담기</button>
            <Link className="detail-buy detail-order-link" to={`/checkout/${product.variantId}?optionId=${selected.optionId}`}>
              즉시 구매하기
            </Link>
          </div>
        </div>
      )}
    </dialog>
  )
}

function ProductContent({ product }: { product: ProductDetail }) {
  const bookmarkKey = `product-bookmark:${product.variantId}`
  const [bookmarked, setBookmarked] = useState(() => localStorage.getItem(bookmarkKey) === 'true')
  const [shareMessage, setShareMessage] = useState('')
  const [imageIndex, setImageIndex] = useState(0)
  const [selected, setSelected] = useState<ProductOption | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const images = [...product.images].sort((a, b) => a.displayOrder - b.displayOrder)
  const activeImage = images[imageIndex]?.imageUrl
  const category = isProductCategory(product.category) ? product.category : null
  const canBuy = product.status === 'ON_SALE' && product.options.some((option) => option.purchasable)
  const reviewCount = product.reviewSummary.count || product.reviews.length
  const averageRating = product.reviewSummary.averageRating ?? (
    product.reviews.length
      ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length
      : null
  )

  function toggleBookmark() {
    localStorage.setItem(bookmarkKey, String(!bookmarked))
    setBookmarked(!bookmarked)
  }

  async function shareProduct() {
    try {
      if (navigator.share) {
        await navigator.share({ title: product.productName, url: window.location.href })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setShareMessage('상품 링크를 복사했어요.')
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setShareMessage('공유할 수 없어요. 주소창에서 링크를 복사해 주세요.')
    }
  }

  return (
    <>
      <div className="detail-layout">
        <section className="detail-gallery" aria-label="상품 사진">
          <div className="detail-main-image">
            <DetailImage key={activeImage} src={activeImage} alt={product.productName} />
            {imageIndex > 0 && (
              <button className="detail-gallery-arrow detail-gallery-prev" type="button" aria-label="이전 사진" onClick={() => setImageIndex(imageIndex - 1)}>‹</button>
            )}
            {imageIndex < images.length - 1 && (
              <button className="detail-gallery-arrow detail-gallery-next" type="button" aria-label="다음 사진" onClick={() => setImageIndex(imageIndex + 1)}>›</button>
            )}
          </div>
          {images.length > 1 && (
            <div className="detail-gallery-steps" role="group" aria-label="사진 선택">
              {images.map((image, index) => (
                <button key={`${index}:${image.imageUrl}`} type="button" aria-label={`상품 사진 ${index + 1}`} aria-pressed={index === imageIndex} onClick={() => setImageIndex(index)} />
              ))}
            </div>
          )}
          {product.otherVariants.length > 0 && (
            <div className="detail-variants">
              <h2>다른 색상</h2>
              <ul>
                <li aria-current="true"><DetailImage src={images[0]?.imageUrl} alt="" /><span>{product.color}</span></li>
                {product.otherVariants.map((variant) => (
                  <li key={variant.variantId}>
                    <Link to={`/product/detail/${variant.variantId}`}>
                      <DetailImage src={variant.imageUrl} alt="" /><span>{variant.color}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="detail-info" aria-labelledby="product-title">
          <div className="detail-meta">
            {category && <Link className="detail-category" to={`/product/category/${category}`}>{categoryLabels[category]}</Link>}
            <span>{product.brand.brandName}</span>
          </div>
          <p className="detail-price">{won(selected?.price ?? product.price)}</p>
          <h1 id="product-title">{product.productName}</h1>
          <div className="detail-review-summary">
            <span className="detail-review-star" aria-hidden="true">★</span>
            {averageRating !== null && <strong>{averageRating.toFixed(1)}</strong>}
            <a className="detail-review-link" href="#product-reviews">리뷰 {numberFormat.format(reviewCount)}</a>
          </div>
          {selected && <p role="status">선택한 사이즈 {selected.size} · {won(selected.price)}</p>}
          <div className="detail-main-actions">
            <button className="detail-utility" type="button" aria-pressed={bookmarked} onClick={toggleBookmark}>
              <span aria-hidden="true">{bookmarked ? '★' : '☆'}</span>
              북마크
            </button>
            <button className="detail-utility" type="button" onClick={shareProduct}>
              <span aria-hidden="true">↗</span>
              공유
            </button>
            <button className="detail-buy detail-primary-buy" type="button" aria-haspopup="dialog" disabled={!canBuy} onClick={() => setDialogOpen(true)}>
              {canBuy ? '구매하기' : '품절'}
            </button>
          </div>
          {shareMessage && <p className="detail-share-status" role="status">{shareMessage}</p>}

          <section className="detail-benefits" aria-label="구매 안내 예시">
            <div className="detail-benefits-heading">
              <strong>정품 보증 · 전문가 검수 · 가품 보상</strong>
              <small>샘플</small>
            </div>
            <div className="detail-benefits-delivery">
              <span><strong>빠른배송 {won(deliveryOptions[0].fee)}</strong> {deliveryOptions[0].estimate}</span>
              <span><strong>일반배송 {deliveryOptions[1].fee ? won(deliveryOptions[1].fee) : '무료'}</strong> {deliveryOptions[1].estimate}</span>
            </div>
            <div className="detail-benefits-meta">
              {product.modelNumber && <span>모델 번호 {product.modelNumber}</span>}
              {product.color && <span>색상 {product.color}</span>}
            </div>
            <div><strong>계좌 간편결제 시 1% 적립</strong> <small>혜택 예시</small></div>
          </section>

          <a className="detail-promo" href="/#categories">
            <img src="/storefront/winter-editorial.webp" alt="" width="92" height="60" loading="lazy" />
            <span><strong>겨울 컬렉션</strong><span>아우터부터 액세서리까지 둘러보기</span></span>
            <small>배너 예시</small>
          </a>
        </section>
      </div>
      <section className="detail-section" id="product-reviews" aria-labelledby="product-reviews-title">
        <h2 id="product-reviews-title">리뷰 {numberFormat.format(reviewCount)}</h2>
        <p className="detail-average-rating">
          <span className="detail-review-star" aria-hidden="true">★</span>
          {averageRating === null ? <span>평점 없음</span> : (
            <span aria-label={`평균 별점 5점 만점에 ${averageRating.toFixed(1)}점`}>{averageRating.toFixed(1)}</span>
          )}
        </p>
        {product.reviews.length ? (
          <ul className="detail-reviews">
            {product.reviews.map((review) => (
              <li key={review.reviewId}>
                <strong><span className="detail-review-star" aria-hidden="true">★</span> <span className="detail-review-score" aria-label={`별점 ${review.rating}점`}>{review.rating}</span></strong>
                <span>{review.purchasedSize && `${review.purchasedSize} · `}{review.createdAt.slice(0, 10)}</span>
                <p>{review.content}</p>
              </li>
            ))}
          </ul>
        ) : <p>등록된 리뷰가 없어요.</p>}
      </section>
      {dialogOpen && (
        <SizeDialog product={product} imageUrl={activeImage} selected={selected} onSelect={setSelected} onClose={() => setDialogOpen(false)} />
      )}
    </>
  )
}

function ProductRequest({ variantId }: { variantId: string }) {
  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchProductDetail(variantId, controller.signal).then((result) => {
      if (!controller.signal.aborted) setProduct(result)
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return
      const message = isAxiosError<{ message?: string }>(error) ? error.response?.data?.message : undefined
      setError(message || '상품 정보를 불러오지 못했어요.')
    })
    return () => controller.abort()
  }, [variantId, attempt])

  if (error) return (
    <div className="detail-message">
      <p role="alert">{error}</p>
      <button type="button" onClick={() => {
        setError('')
        setAttempt((value) => value + 1)
      }}>다시 시도</button>
    </div>
  )
  if (!product) return <p className="detail-message" role="status">상품 정보를 불러오는 중이에요.</p>
  return <ProductContent product={product} />
}

export default function ProductDetailPage() {
  const { variantId = '' } = useParams()

  return (
    <div className="storefront product-detail">
      <header className="storefront-header">
        <div className="storefront-width storefront-header-inner">
          <Link className="storefront-brand" to="/">AI<span>Commerce</span></Link>
          <nav aria-label="고객 메뉴">
            <Link to="/#categories">카테고리</Link>
            <StorefrontSession />
          </nav>
        </div>
      </header>
      <main className="storefront-width storefront-main">
        {/^[1-9]\d*$/.test(variantId)
          ? <ProductRequest key={variantId} variantId={variantId} />
          : <p className="detail-message" role="alert">상품을 찾을 수 없어요.</p>}
      </main>
    </div>
  )
}
