import { BrowserRouter, Route, Routes } from 'react-router-dom'
import StorefrontHeader from '../components/StorefrontHeader'
import StorefrontChat from '../components/StorefrontChat'
import AuthPage from '../pages/auth/AuthPage'
import JoinPage from '../pages/auth/JoinPage'
import HomePage from '../pages/home/HomePage'
import SearchPage from '../pages/search/SearchPage'
import CategoryPage from '../pages/product/CategoryPage'
import ProductDetailPage from '../pages/product/ProductDetailPage'
import CustomerOrdersPage, { CustomerOrderDetailPage } from '../pages/order/CustomerOrdersPage'
import OrderSheetPage from '../pages/order/OrderSheetPage'
import PaymentCompletePage from '../pages/order/PaymentCompletePage'

export function Router() {
  return (
    <BrowserRouter>
      <StorefrontHeader />
      <Routes>
        <Route element={<StorefrontChat />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/search/result" element={<SearchPage />} />
          <Route path="/product/category/:category" element={<CategoryPage />} />
          <Route path="/product/detail/:variantId" element={<ProductDetailPage />} />
        </Route>
        <Route path="/checkout/:variantId" element={<OrderSheetPage />} />
        <Route path="/order/sheet/:variantId" element={<OrderSheetPage />} />
        <Route path="/order/complete/:orderNumber" element={<PaymentCompletePage />} />
        <Route path="/order/list" element={<CustomerOrdersPage />} />
        <Route path="/order/:orderNumber" element={<CustomerOrderDetailPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/auth/join" element={<JoinPage />} />
      </Routes>
    </BrowserRouter>
  )
}
