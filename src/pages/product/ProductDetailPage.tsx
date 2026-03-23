// react
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSearchParams } from 'react-router-dom'
// api
// wishListApi
import { GetProductDetailApi, WishListApi } from '../../api/product/Product'
// type
import type { ProductDetailResponseDto } from '../../types/product/Product'
// css
import '../../css/product/ProductDetail.css'
//token
import { useAuthStore } from '../../api/store/authStore'

function ProductDetailPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const id = searchParams.get('productId')

  const accessToken = useAuthStore((state) => state.accessToken)
  const [product, setProduct] = useState<ProductDetailResponseDto | null>(null)
  const [loading, setLoading] = useState(false)
  const [isWished, setIsWished] = useState(false)
  const [wishListSize, setWishListSize] = useState(0)

  useEffect(() => {
    const fetchDetail = async () => {
      if (!id) return
      setLoading(true)
      setProduct(null)
      try {
        const data = await GetProductDetailApi(Number(id))
        console.log("응답");
        console.log(data);
        setProduct(data)
        setWishListSize(data.wishListSize)
      } catch (e) {
        console.error('상품 상세 조회 실패', e)
      } finally {
        setLoading(false)
      }
    }
    fetchDetail()
  }, [id])

  const toggleHeart = async () => {
    if (!product) return
    if(accessToken == null){
        alert("로그인 후 이용 가능합니다.");
        return;
    }
    try {
      const data = await WishListApi(product.id)
      setIsWished(data.isWished)
      setWishListSize(data.wishListSize)
    } catch (e) {
      console.error('위시리스트 토글 실패', e)
    }
  }

  if (loading) return (
    <p style={{ textAlign: 'center', padding: '80px', color: '#aaaaaa' }}>로딩 중...</p>
  )

  if (!product) return null

  return (
    <div>
      {/* NAV */}
      <nav className="detail-nav">
        <a href="/" className="detail-nav-logo">MARKET<span>.</span></a>
        <div className="detail-nav-right">
          <a href="/" className="detail-nav-link">전체 상품</a>
          <a href="/auction/list" className="detail-nav-link">경매</a>
          <a href="/search" className="detail-nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none"
              viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            검색하기
          </a>
        </div>
      </nav>

      {/* BREADCRUMB */}
      <div className="detail-breadcrumb">
        홈 <span>›</span> 상품 <span>›</span> <strong>{product.name}</strong>
      </div>

      {/* PRODUCT DETAIL */}
      <div className="detail-product-wrapper">

        {/* LEFT: IMAGE */}
        <div className="detail-image-section">
          <div className="detail-main-image-wrap">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} />
            ) : (
              <div className="detail-image-placeholder">📦</div>
            )}
          </div>
        </div>

        {/* RIGHT: INFO */}
        <div className="detail-info-section">
          {/* 가격 */}
          <div className="detail-current-price">
            {product?.price?.toLocaleString()}원
          </div>

          {/* 상품명 */}
          <div className="detail-product-name-ko">{product.name}</div>
          <div className="detail-product-name-en">{product.brand}</div>

          {/* 태그 */}
          <div className="detail-tag-row">
            <span className="detail-tag detail-tag-category">{product.brand}</span>
          </div>

          {/* 상품 설명 */}
          <div className="detail-section-title">
            PRODUCT DESCRIPTION
            <p className="detail-description-text">{product.description}</p>
          </div>

          {/* 메타 정보 */}
          <div className="detail-meta-row">
            <span>상품 등록일 <strong>{product?.price?.toLocaleString()}원</strong></span>
            <span>발매가 <strong>{product?.price?.toLocaleString()}원</strong></span>
          </div>

          {/* 액션 버튼 */}
          <div className="detail-action-row">
            <button className="detail-btn-icon">
              <span className="detail-icon">🔖</span>
            </button>
            <button className="detail-btn-icon">
              <span className="detail-icon">↑</span>
              <span>공유</span>
            </button>
            <button className="detail-btn-icon" onClick={toggleHeart}>
              <span className="detail-icon">{isWished ? '❤️' : '🤍'}</span>
              <span className="detail-count">{wishListSize}</span>
            </button>
          </div>

          {/* 광고 배너 */}
          <div className="detail-ad-banner">
            <div className="detail-ad-icon">🛍</div>
            <div className="detail-ad-text">
              <strong>March Expo 최대 20% 할인</strong>
              <span>알리바바닷컴 인기상품</span>
            </div>
            <span className="detail-ad-label">AD</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetailPage