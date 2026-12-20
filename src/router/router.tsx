import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'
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

import AdminLayout from '../pages/admin/AdminLayout'
import AdminDashboard from '../pages/admin/AdminDashboard'
import { AdminOrders, AdminPayments } from '../pages/admin/AdminLists'
import AdminTransactions from '../pages/admin/AdminTransactions'
import AdminCluster from '../pages/admin/AdminCluster'
import AdminBatch from '../pages/admin/AdminBatch'

function StorefrontLayout() {
  return <><StorefrontHeader /><Outlet /></>
}

export function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="payment" element={<AdminPayments kind={0} />} />
          <Route path="payment/cancel" element={<AdminPayments kind={1} />} />
          <Route path="payment/compensation" element={<AdminPayments kind={2} />} />
          <Route path="transaction/history" element={<AdminTransactions />} />
          <Route path="cluster-evaluation" element={<AdminCluster />} />
          <Route path="batch" element={<AdminBatch />} />
        </Route>
        <Route element={<StorefrontLayout />}>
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
          <Route path="/order/:orderNumber/review" element={<CustomerOrderDetailPage review />} />
          <Route path="/order/:orderNumber" element={<CustomerOrderDetailPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/auth/join" element={<JoinPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
