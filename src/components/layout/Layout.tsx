import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { LayoutDashboard, Building2, PlusCircle, BarChart3, Users, Menu, X, Sun, Moon } from 'lucide-react'
import { useState, useEffect } from 'react'

const navItems = [
  { icon: LayoutDashboard, label: 'Tổng quan', path: '/dashboard' },
  { icon: Building2, label: 'Danh sách BĐS', path: '/properties' },
  { icon: PlusCircle, label: 'Nhập sổ mới', path: '/properties/add' },
  { icon: BarChart3, label: 'Báo cáo', path: '/reports' },
  { icon: Users, label: 'Nhân viên', path: '/users' },
]

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  // Đóng sidebar khi chuyển trang trên mobile
  useEffect(() => { setSidebarOpen(false) }, [location.pathname])

  return (
    <div className="app-layout">
      {/* Overlay mobile */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <h1>BĐS<br />Sen Hồng</h1>
          <span>Quản lý bất động sản</span>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">Menu</div>
          {navItems.map(item => {
            const Icon = item.icon
            const active = location.pathname === item.path
            return (
              <button
                key={item.path}
                className={`nav-item ${active ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                <Icon size={16} />
                {item.label}
              </button>
            )
          })}
        </nav>

        {/* Theme toggle + user */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Theme toggle */}
          <div className="theme-toggle" style={{ alignSelf: 'flex-start' }}>
            <button className={`theme-toggle-btn ${!dark ? 'active' : ''}`} onClick={() => setDark(false)}>
              <Sun size={12} style={{ display: 'inline', marginRight: 4 }} />Sáng
            </button>
            <button className={`theme-toggle-btn ${dark ? 'active' : ''}`} onClick={() => setDark(true)}>
              <Moon size={12} style={{ display: 'inline', marginRight: 4 }} />Tối
            </button>
          </div>

          {/* User info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'var(--blue-dim)', border: '2px solid var(--blue)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, color: 'var(--blue)', fontWeight: 700, flexShrink: 0
            }}>A</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Admin</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>admin@bds.com</div>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        {/* Mobile topbar */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 16px', borderBottom: '1px solid var(--border)',
          background: 'var(--bg-surface)', position: 'sticky', top: 0, zIndex: 50
        }} className="mobile-topbar">
          <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <span style={{ fontFamily: 'Playfair Display, serif', fontWeight: 700, color: 'var(--blue)', fontSize: 16 }}>BĐS Manager</span>
          <button
            className="btn-ghost btn btn-sm"
            onClick={() => setDark(d => !d)}
            style={{ padding: '5px 8px' }}
          >
            {dark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>

        <Outlet />
      </main>
    </div>
  )
}