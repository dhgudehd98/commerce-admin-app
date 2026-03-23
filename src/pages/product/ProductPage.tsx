//react
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
//token
import { useAuthStore } from '../../api/store/authStore'

// api
import { logoutApi } from '../../api/auth/Auth'
import { getProductListApi, RegistProductApi, LLMProductApi } from '../../api/product/Product'


// type 
import type { ProductListResponseDto } from '../../types/product/Product'
//css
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
 const [isLlmLoading, setLlmLoading] = useState(false)

  // 모달 state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isAiAnalysis, setIsAiAnalysis] = useState(false)
  const [isAuction, setIsAuction] = useState(false)
  const [form, setForm] = useState({
    productName: '',
    brandName: '',
    category: '',
    description: '',
    price: 0,
    startDate: '',
    endDate: '',
  })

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

  // 로그인 후 , productList 도달 시 알림 메세지 전송 
  useEffect(() => {
    console.log("=== SSE 연결 ===")
    if (!accessToken) return  // 로그인 안 되어 있으면 연결 안 함

    const eventSource = new EventSource(`/notification/subscribe?token=${accessToken}`);

    eventSource.addEventListener('connect', (e) => {
      console.log('SSE 연결 완료:', e.data)
    })

    // name("notification")으로 보내는 이벤트 수신
    eventSource.addEventListener('notification', (e) => {
      console.log('알림 수신:', e.data)
    })

    eventSource.onerror = (e) => {
      console.error('SSE 에러:', e)
      eventSource.close()
    }

    return () => {
      eventSource.close()
    }
  }, [accessToken])  // accessToken 바뀔 때마다 재실행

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

      // AI로 작성하기가 체크된 경우 
      if(isAiAnalysis){
          setLlmLoading(true) // 이미지 분석중 overlay 출력 

          try{
            const response = await LLMProductApi(file!)
            // ...prev : setForm에 존재하는 다른 값 Category에 대한 값들은 그대로 두고, 현재 요청 온 데이터들만 덮어씌운다는 의미 
            setForm(prev => ({
              ...prev,
              productName : response.productName,
              brandName : response.brandName,
              description : response.description
            }))
          }catch(e){
            console.log("[LLM] 상품 정보 가져오는 중에 에러 발생 Message : "  + e)
          }finally{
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
    
    //이미지 파일 가져오기 
    const fileInput = document.querySelector<HTMLInputElement>('.image-upload-area input[type="file"]')
    const image = fileInput?.files?.[0]

    if(!image){
      alert("이미지를 첨부해주세요.");
      return
    }

    try{
      const response = await RegistProductApi({
        productName: form.productName,
        brandName: form.brandName,
        category: form.category,
        description: form.description,
        price: form.price,
        isAuction: isAuction,
        auctionStartDate: form.startDate,
        auctionEndDate: form.endDate,
      }, image)

      if(response.result === 'Y'){
        alert(response.message);
      }
      else{
        alert(response.message);
      }
    }catch(e){
      console.error("상품 등록 실패 : " + e);
    }
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setPreviewUrl(null)
    setIsAiAnalysis(false)
    setIsAuction(false)
    setForm({ productName: '', brandName: '', category: '', description: '', price: 0, startDate: '', endDate: '' })
  }

  const registModalOpen = () =>{
    // 로그인을 하지 않은 경우 상품 등록 모달 사용 불가 
    if(accessToken == null){
      alert("로그인 후 상품 등록이 가능합니다.");
      return;
    }
    else{
      setIsModalOpen(true);
    }
  }

  return (
    <div>
      {/* NAV */}
      <nav>
        <a href="/" className="nav-logo">MARKET<span>.</span></a>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button className="register-btn" onClick={registModalOpen}>
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none"
              viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            상품 등록
          </button>
          {accessToken ? (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <span className="nav-nickname">안녕하세요. {nickname}님</span>
              <button className="nav-search" onClick={logout}>로그아웃</button>
            </div>
          ) : (
            <button className="nav-search" onClick={() => navigate('/auth')}>로그인</button>
          )}

          <button className="nav-search" onClick={() => navigate('/search')}>
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none"
                 viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            상품 검색
          </button>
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
          if (e.target === e.currentTarget) handleModalClose()
        }}>
          <div className="modal">
            {/* 헤더 */}
            <div className="modal-header">
              <h2 className="modal-title">상품 등록<span>.</span></h2>
              <button className="modal-close" onClick={handleModalClose}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none"
                  viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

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

            {/* 입력 폼 */}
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
              {/* AI로 작성하기 */}
              
              <div className="form-group full">
                <label className="auction-check-row" onChange={() => setIsAiAnalysis(!isAiAnalysis)}>
                  <input type="checkbox" checked={isAiAnalysis} />
                  <div className={`custom-checkbox ${isAiAnalysis ? 'checked' : ''}`} />
                  <span className="auction-check-label">AI로 작성하기</span>
                </label>
              </div>

              {/* 상품명 */}
              <div className="form-group full">
                <label className="form-label">상품명</label>
                <input
                  type="text"
                  className="form-input"
                  id="productName"
                  placeholder="상품명을 입력하세요"
                  value={form.productName}
                  onChange={handleChange}
                />
              </div>

              {/* 브랜드 */}
              <div className="form-group">
                <label className="form-label">브랜드</label>
                <input
                  type="text"
                  className="form-input"
                  id="brandName"
                  placeholder="브랜드명"
                  value={form.brandName}
                  onChange={handleChange}
                />
              </div>

              {/* 카테고리 */}
              <div className="form-group">
                <label className="form-label">카테고리</label>
                <select
                  className="form-select"
                  id="category"
                  value={form.category}
                  onChange={handleChange}
                >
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

              {/* 설명 */}
              <div className="form-group full">
                <label className="form-label">설명</label>
                <textarea
                  className="form-textarea"
                  id="description"
                  placeholder="상품 설명을 입력하세요"
                  value={form.description}
                  onChange={handleChange}
                />
              </div>

              {/* 가격 */}
              <div className="form-group full">
                <label className="form-label">가격 (원)</label>
                <input
                  type="number"
                  className="form-input"
                  id="price"
                  placeholder="0"
                  value={form.price}
                  onChange={handleChange}
                />
              </div>

              {/* 경매 체크 */}
              <div className="form-group full">
                <label className="auction-check-row">
                  <input type="checkbox" checked={isAuction} onChange={() => setIsAuction(!isAuction)}/>
                  <div className={`custom-checkbox ${isAuction ? 'checked' : ''}`} />
                  <span className="auction-check-label">🔨 경매로 등록하기</span>
                </label>
              </div>

              {/* 경매 날짜 */}
              <div className={`auction-date-group ${isAuction ? 'open' : ''}`}>
                <div className="form-group">
                  <label className="form-label">경매 시작일</label>
                  <input
                    type="date"
                    className="form-input"
                    id="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">경매 마감일</label>
                  <input
                    type="date"
                    className="form-input"
                    id="endDate"
                    value={form.endDate}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* 제출 버튼 */}
            <button className="modal-submit" onClick={registProduct}>
              등록하기
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductPage