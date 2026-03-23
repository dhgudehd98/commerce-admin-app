import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AuthPage from '../pages/auth/AuthPage'
import ProductPage from '../pages/product/ProductPage'
import ProductDetailPage from '../pages/product/ProductDetailPage'
import SearchPage from '../pages/search/SearchPage'
import SearchResultPage from '../pages/search/SearchResultPage'

export function Router() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 공개 페이지 */}
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/" element={<ProductPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/search/result" element={<SearchResultPage />} />
        <Route path="/product" element={<ProductDetailPage />} />
        {/* <Route path="/auth/signup" element={<SignupPage />} /> */}

        {/* 로그인 필요한 페이지 */}
      </Routes>
    </BrowserRouter>
  )
}