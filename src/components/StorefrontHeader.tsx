import { Link, NavLink } from 'react-router-dom'
import StorefrontSession from '../pages/auth/StorefrontSession'
import './StorefrontHeader.css'

export default function StorefrontHeader() {
  return (
    <header className="shop-header">
      <div className="storefront-width">
        <nav className="shop-utility" aria-label="계정 메뉴">
          <button type="button" disabled>고객센터</button>
          <Link to="/order/list">마이페이지</Link>
          {['관심', '알림'].map((label) => (
            <button key={label} type="button" disabled>{label}</button>
          ))}
          <StorefrontSession />
        </nav>
        <div className="shop-header-main">
          <Link className="storefront-brand" to="/" aria-label="AI Commerce 홈">AI<span>Commerce</span></Link>
          <nav className="shop-navigation" aria-label="쇼핑 메뉴">
            <NavLink to="/" end>HOME</NavLink>
            <button type="button" disabled>STYLE</button>
            <a href="/#categories">SHOP</a>
            <NavLink className="shop-icon" to="/search" aria-label="검색">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
            </NavLink>
            <button type="button" className="shop-icon" disabled aria-label="장바구니">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l1 14H4L5 7Zm4 3V6a3 3 0 0 1 6 0v4" /></svg>
            </button>
            <button type="button" className="shop-icon" disabled aria-label="전체 메뉴">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
            </button>
          </nav>
        </div>
      </div>
    </header>
  )
}
