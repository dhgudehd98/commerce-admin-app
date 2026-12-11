import { NavLink, Outlet } from 'react-router-dom'
import { operations } from './adminData'
import './AdminLayout.css'

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <NavLink className="admin-brand" to="/admin">Commerce Admin<small>PAYMENT OPERATIONS</small></NavLink>
        <p className="admin-nav-title">운영 관리</p>
        <nav aria-label="관리자 메뉴">
          {operations.map(({ path, title }) => <NavLink key={path} to={path} end>{title}</NavLink>)}
        </nav>
      </aside>
      <main className="admin-main"><Outlet /></main>
    </div>
  )
}
