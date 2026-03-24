import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom'
import AuthPage from '../pages/auth/AuthPage'
import ProductPage from '../pages/product/ProductPage'
import ProductDetailPage from '../pages/product/ProductDetailPage'
import SearchPage from '../pages/search/SearchPage'
import SearchResultPage from '../pages/search/SearchResultPage'
import AuctionPage from '../pages/auction/AuctionPage'

import Header from '../pages/header/HeaderPage'

function Layout() {
  return (
    <div>
      <Header />
      <Outlet />
    </div>
  )
}

export function Router() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 헤더 없는 페이지 */}
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/search/result" element={<SearchResultPage />} />

        {/* 헤더 있는 페이지 */}
        <Route element={<Layout />}>
          <Route path="/" element={<ProductPage />} />
          <Route path="/product" element={<ProductDetailPage />} />
          <Route path="/auction" element={<AuctionPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}