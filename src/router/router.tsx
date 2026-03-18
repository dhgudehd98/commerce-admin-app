import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AuthPage from '../pages/auth/AuthPage'
import ProductPage from '../pages/product/ProductPage'

export function Router() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 공개 페이지 */}
        <Route path="/" element={<AuthPage />} />
        <Route path="/product/list" element={<ProductPage />} />
        {/* <Route path="/auth/login" element={<LoginPage />} /> */}
        {/* <Route path="/auth/signup" element={<SignupPage />} /> */}

        {/* 로그인 필요한 페이지 */}
      </Routes>
    </BrowserRouter>
  )
}