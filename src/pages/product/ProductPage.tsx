//react
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
//token
import { useAuthStore } from '../../api/store/authStore'

// api
import { logoutApi } from '../../api/auth/Auth'
import { getProductListApi, RegistProductApi, LLMProductApi } from '../../api/product/Product'
import { getBrandListApi } from '../../api/brand/Brand'

// type 
import type { ProductListResponseDto } from '../../types/product/Product'
import type { BrandListResponseDto } from '../../types/brand/Brand'
//css
import '../../css/product/ProductPage.css'

function ProductPage() {
  const navigate = useNavigate()
  const [products, setProducts] = useState<ProductListResponseDto[]>([])
  const [sort, setSort] = useState<string | undefined>(undefined)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const lastIdRef = useRef<number | undefined>(undefined)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const nickname = useAuthStore((state) => state.nickname)
  const accessToken = useAuthStore((state) => state.accessToken)
  const [isLlmLoading, setLlmLoading] = useState(false)

  // 브랜드 state
  const [brands, setBrands] = useState<BrandListResponseDto[]>([])
  const [selectedBrandId, setSelectedBrandId] = useState<number | null>(null)

  // 모달 state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isAiAnalysis, setIsAiAnalysis] = useState(false)
  const [isAuction, setIsAuction] = useState(false)
  const [form, setForm] = useState({
    productName: '',
    brandId : 0,
    brandName: '',
    category: '',
    description: '',
    price: 0,
    startDate: '',
    endDate: '',
  })

  const fetchProducts = async (lastId?: number) => {
    if (loading || !hasMore) return
    setLoading(true)
    try {
      const data = await getProductListApi(lastId, sort)
      if (data.length === 0) {
        setHasMore(false)
        return
      }
      setProducts(prev => lastId === undefined ? data : [...prev, ...data])
      lastIdRef.current = data[data.length - 1].id
      if (data.length < 10) setHasMore(false)
    } catch (e) {
      console.error('상품 목록 조회 실패', e)
    } finally {
      setLoading(false)
    }
  }

  // 브랜드 목록 조회
  const fetchBrands = async () => {
    try {
      const data = await getBrandListApi()
      setBrands(data)
    } catch (e) {
      console.error('브랜드 목록 조회 실패', e)
    }
  }

  // 최초 로드
  useEffect(() => {
    lastIdRef.current = undefined
    setProducts([])
    setHasMore(true)
    fetchProducts(undefined)
  }, [sort])

  // 스크롤 감지
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 300
        && !loading
        && hasMore
      ) {
        fetchProducts(lastIdRef.current)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [loading, hasMore])

  const logout = async () => {
    try {
      await logoutApi()
      useAuthStore.getState().clear(false)
      navigate('/auth')
    } catch (e) {
      console.error('로그아웃 실패', e)
    }
  }

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setPreviewUrl(URL.createObjectURL(file))

    if (isAiAnalysis) {
      setLlmLoading(true)
      try {
        const response = await LLMProductApi(file!)
        setForm(prev => ({
          ...prev,
          productName: response.productName,
          brandName: response.brandName,
          description: response.description
        }))
      } catch (e) {
        console.log("[LLM] 상품 정보 가져오는 중에 에러 발생 Message : " + e)
      } finally {
        setLlmLoading(false)
      }
    }
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.id]: e.target.value })
  }

  const registProduct = async () => {
    const fileInput = document.querySelector<HTMLInputElement>('.image-upload-area input[type="file"]')
    const image = fileInput?.files?.[0]

    if (!image) {
      alert("이미지를 첨부해주세요.")
      return
    }

    try {
      const response = await RegistProductApi({
        productName: form.productName,
        brandId : form.brandId,
        brandName: form.brandName,
        category: form.category,
        description: form.description,
        price: form.price,
        isAuction: isAuction,
        auctionStartDate: form.startDate,
        auctionEndDate: form.endDate,
      }, image)

      if (response.result === 'Y') {
        alert(response.message)
      } else {
        alert(response.message)
      }
    } catch (e) {
      console.error("상품 등록 실패 : " + e)
    }
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setPreviewUrl(null)
    setIsAiAnalysis(false)
    setIsAuction(false)
    setSelectedBrandId(null)
    setForm({ productName: '', brandId :0, brandName: '', category: '', description: '', price: 0, startDate: '', endDate: '' })
  }

  const registModalOpen = () => {
    if (accessToken == null) {
      alert("로그인 후 상품 등록이 가능합니다.")
      return
    }
    fetchBrands()  // 모달 열 때 브랜드 목록 조회
    setIsModalOpen(true)
  }

  const handleSort = (newSort: string | undefined) => {
    setSort(newSort)
  }

  return (
    <div>
      <main>
        <div className="page-header">
          <h1 className="page-title">ALL<span>.</span><br />PRODUCTS</h1>

          <div className="tab-wrapper">
            <button className="tab-btn active" onClick={() => navigate('/')}>상품</button>
            <button className="tab-btn" onClick={() => navigate('/auction')}>경매</button>
          </div>

          <div className="sort-wrapper">
            <span className="sort-label">정렬</span>
            <button
              className={`sort-btn ${sort === undefined ? 'active' : ''}`}
              onClick={() => handleSort(undefined)}
            >기본</button>
            <button
              className={`sort-btn ${sort === 'price' ? 'active' : ''}`}
              onClick={() => handleSort('price')}
            >가격순</button>
            <button
              className={`sort-btn ${sort === 'name' ? 'active' : ''}`}
              onClick={() => handleSort('name')}
            >이름순</button>
            <button className="register-btn" onClick={registModalOpen}>
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none"
                viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              상품 등록
            </button>
          </div>
        </div>

        {/* 상품 그리드 */}
        {products.length > 0 && (
          <div className="product-grid">
            {products.map((product) => (
              <div
                key={product.id}
                className="product-card"
                onClick={() => navigate(`/product?productId=${product.id}`)}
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

        {loading && (
          <p style={{ textAlign: 'center', padding: '40px', color: 'var(--muted)' }}>로딩 중...</p>
        )}

        {!loading && products.length === 0 && (
          <div className="empty">
            <div className="empty-icon">📦</div>
            <p>등록된 상품이 없어요</p>
          </div>
        )}

        {!hasMore && products.length > 0 && (
          <p style={{ textAlign: 'center', padding: '20px', color: 'var(--muted)', fontSize: '0.85rem' }}>
            모든 상품을 불러왔어요
          </p>
        )}
      </main>

      {/* 상품 등록 모달 */}
      {isModalOpen && (
        <div className="modal-overlay open" onClick={(e) => {
          if (e.target === e.currentTarget) handleModalClose()
        }}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">상품 등록<span>.</span></h2>
              <button className="modal-close" onClick={handleModalClose}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none"
                  viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* 브랜드 선택 - 이미지 업로드 위에 */}
            <div className="form-group full">
              <label className="form-label">브랜드 선택</label>
              <select
                className="form-select"
                value={selectedBrandId ?? ''}
                onChange={(e) => {
                  const id = Number(e.target.value)
                  setSelectedBrandId(id)
                  const brand = brands.find(b => b.brandId === id)
                  if (brand) setForm(prev => ({ ...prev, brandName: brand.brandName, brandId: brand.brandId }))
                }}
              >
                <option value="">브랜드를 선택하세요</option>
                {brands.map((brand) => (
                  <option key={brand.brandId} value={brand.brandId}>
                    {brand.brandName}
                  </option>
                ))}
              </select>
            </div>

            {/* 브랜드 선택 후에만 이하 내용 표시 */}
            {selectedBrandId && (
              <>
                {/* 이미지 업로드 */}
                <div className="image-upload-area">
                  <input type="file" accept="image/*" onChange={handleImageChange} />
                  {previewUrl ? (
                    <img className="image-preview visible" src={previewUrl} alt="미리보기" />
                  ) : (
                    <div id="uploadPlaceholder">
                      <div className="upload-icon">🖼️</div>
                      <p className="upload-text"><strong>클릭하거나 드래그</strong>해서 이미지 업로드</p>
                      <p className="upload-text" style={{ fontSize: '0.78rem', marginTop: '4px' }}>JPG, PNG, WEBP 지원</p>
                    </div>
                  )}
                </div>

                <div className="form-grid">
                  {isLlmLoading && (
                    <div style={{
                      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                      background: 'rgba(0,0,0,0.5)', zIndex: 9999,
                      display: 'flex', justifyContent: 'center', alignItems: 'center'
                    }}>
                      <div style={{ textAlign: 'center', color: 'white' }}>
                        <p>AI가 상품 정보를 분석중입니다...</p>
                      </div>
                    </div>
                  )}

                  <div className="form-group full">
                    <label className="auction-check-row" onChange={() => setIsAiAnalysis(!isAiAnalysis)}>
                      <input type="checkbox" checked={isAiAnalysis} />
                      <div className={`custom-checkbox ${isAiAnalysis ? 'checked' : ''}`} />
                      <span className="auction-check-label">AI로 작성하기</span>
                    </label>
                  </div>

                  <div className="form-group full">
                    <label className="form-label">상품명</label>
                    <input type="text" className="form-input" id="productName"
                      placeholder="상품명을 입력하세요" value={form.productName} onChange={handleChange} />
                  </div>

                  <div className="form-group">
                    <label className="form-label">브랜드</label>
                    <input type="text" className="form-input" id="brandName"
                      placeholder="브랜드명" value={form.brandName} onChange={handleChange} readOnly />
                  </div>

                  <div className="form-group">
                    <label className="form-label">카테고리</label>
                    <select className="form-select" id="category" value={form.category} onChange={handleChange}>
                      <option value="">카테고리 선택</option>
                      <option value="SHOES">신발</option>
                      <option value="TOPS">상의</option>
                      <option value="BOTTOMS">하의</option>
                      <option value="OUTER">아우터</option>
                      <option value="ACCESSORIES">악세서리</option>
                      <option value="BAG">가방</option>
                      <option value="ETC">기타</option>
                    </select>
                  </div>

                  <div className="form-group full">
                    <label className="form-label">설명</label>
                    <textarea className="form-textarea" id="description"
                      placeholder="상품 설명을 입력하세요" value={form.description} onChange={handleChange} />
                  </div>

                  <div className="form-group full">
                    <label className="form-label">가격 (원)</label>
                    <input type="number" className="form-input" id="price"
                      placeholder="0" value={form.price} onChange={handleChange} />
                  </div>

                  <div className="form-group full">
                    <label className="auction-check-row">
                      <input type="checkbox" checked={isAuction} onChange={() => setIsAuction(!isAuction)} />
                      <div className={`custom-checkbox ${isAuction ? 'checked' : ''}`} />
                      <span className="auction-check-label">🔨 경매로 등록하기</span>
                    </label>
                  </div>

                  <div className={`auction-date-group ${isAuction ? 'open' : ''}`}>
                    <div className="form-group">
                      <label className="form-label">경매 시작일</label>
                      <input type="date" className="form-input" id="startDate"
                        value={form.startDate} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">경매 마감일</label>
                      <input type="date" className="form-input" id="endDate"
                        value={form.endDate} onChange={handleChange} />
                    </div>
                  </div>
                </div>

                <button className="modal-submit" onClick={registProduct}>등록하기</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductPage