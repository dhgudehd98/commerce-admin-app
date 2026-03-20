import { useEffect, useState } from 'react'
import { useAuthStore } from '../../api/store/authStore'
import { logoutApi } from '../../api/auth/Auth'
import { getProductListApi } from '../../api/product/Product'
import type { ProductListResponseDto } from '../../types/product/Product'
import { useNavigate } from 'react-router-dom'
import '../../css/product/ProductPage.css'

function ProductPage() {
  const navigate = useNavigate()
  const [products, setProducts] = useState<ProductListResponseDto[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [sort, setSort] = useState<string | undefined>(undefined)
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const nickname = useAuthStore((state) => state.nickname)
  const accessToken = useAuthStore((state) => state.accessToken)

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const data = await getProductListApi(page, sort)
      setProducts(data.content)
      setTotalPages(data.totalPages)
    } catch (e) {
      console.error('상품 목록 조회 실패', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [page, sort])

  const logout = async () => {
    try {
      await logoutApi()
      useAuthStore.getState().clear(false)
      navigate('/auth')
    } catch (e) {
      console.error('로그아웃 실패', e)
    }
  }

  return (
    <div>
      {/* NAV */}
      <nav>
        <a href="/" className="nav-logo">MARKET<span>.</span></a>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button className="register-btn" onClick={() => setIsModalOpen(true)}>
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none"
              viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            상품 등록
          </button>
          {accessToken ? (
             // 로그인 상태
             <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
               <span className="nav-nickname">안녕하세요. {nickname}님</span>
               <button className="nav-search" onClick={logout}>로그아웃</button>
             </div>
           ) : (
             // 비로그인 상태
             <button className="nav-search" onClick={() => navigate('/auth')}>로그인</button>
           )}
        </div>
      </nav>

      <main>
        <div className="page-header">
          <h1 className="page-title">ALL<span>.</span><br />PRODUCTS</h1>

          <div className="tab-wrapper">
            <button className="tab-btn active">상품</button>
            <button className="tab-btn">경매</button>
          </div>

          <div className="sort-wrapper">
            <span className="sort-label">정렬</span>
            <button
              className={`sort-btn ${sort === undefined ? 'active' : ''}`}
              onClick={() => { setSort(undefined); setPage(0) }}
            >기본</button>
            <button
              className={`sort-btn ${sort === 'price' ? 'active' : ''}`}
              onClick={() => { setSort('price'); setPage(0) }}
            >가격순</button>
            <button
              className={`sort-btn ${sort === 'name' ? 'active' : ''}`}
              onClick={() => { setSort('name'); setPage(0) }}
            >이름순</button>
          </div>
        </div>

        {loading && <p style={{ textAlign: 'center', padding: '40px', color: 'var(--muted)' }}>로딩 중...</p>}

        {/* 상품 그리드 */}
        {!loading && products.length > 0 && (
          <div className="product-grid">
            {products.map((product) => (
              <div
                key={product.id}
                className="product-card"
                onClick={() => navigate(`/product/${product.id}`)}
              >
                <div className="card-image-wrap">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} className="card-image" />
                  ) : (
                    <div className="card-image-placeholder">📦</div>
                  )}
                </div>
                <div className="card-body">
                  <div className="card-brand">{product.brand}</div>
                  <div className="card-name">{product.name}</div>
                  <div className="card-footer">
                    <span className="card-price">{product.price.toLocaleString()}원</span>
                    <div className="card-arrow">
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

        {/* 상품 없을 때 */}
        {!loading && products.length === 0 && (
          <div className="empty">
            <div className="empty-icon">📦</div>
            <p>등록된 상품이 없어요</p>
          </div>
        )}

        {/* 페이지네이션 */}
        {totalPages > 1 && (
          <div className="pagination">
            <button className="page-btn" onClick={() => setPage(0)} disabled={page === 0}>«</button>
            {Array.from({ length: totalPages }, (_, i) => i)
              .slice(
                Math.max(0, Math.min(page - 2, totalPages - 5)),
                Math.min(totalPages, Math.max(page + 3, 5))
              )
              .map((i) => (
                <button
                  key={i}
                  className={`page-btn ${page === i ? 'active' : ''}`}
                  onClick={() => setPage(i)}
                >
                  {i + 1}
                </button>
              ))}
            <button className="page-btn" onClick={() => setPage(totalPages - 1)} disabled={page === totalPages - 1}>»</button>
          </div>
        )}
      </main>

      {/* 상품 등록 모달 */}
      {isModalOpen && (
        <div className="modal-overlay open" onClick={(e) => {
          if (e.target === e.currentTarget) setIsModalOpen(false)
        }}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">상품 등록<span>.</span></h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none"
                  viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>상품 등록 폼은 별도 구현 예정</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductPage