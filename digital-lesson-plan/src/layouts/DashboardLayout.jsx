import { useState } from 'react';
import { NavLink, useNavigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './DashboardLayout.css';

// ── Icon components ──────────────────────────────────────────────────────────
const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const ICONS = {
  overview:  'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10',
  plans:     'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2 M9 5a2 2 0 002 2h2a2 2 0 002-2 M9 5a2 2 0 012-2h2a2 2 0 012 2',
  create:    'M12 5v14 M5 12h14',
  review:    'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2 M9 12l2 2 4-4',
  users:     'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M9 7a4 4 0 100 8 4 4 0 000-8z M23 21v-2a4 4 0 00-3-3.87 M16 3.13a4 4 0 010 7.75',
  search:    'M21 21l-4.35-4.35 M17 11A6 6 0 105 11a6 6 0 0012 0z',
  logout:    'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9',
  menu:      'M3 12h18 M3 6h18 M3 18h18',
  close:     'M18 6L6 18 M6 6l12 12',
  chevron:   'M9 18l6-6-6-6',
};

// ── Role-based nav config ────────────────────────────────────────────────────
const NAV_BY_ROLE = {
  Teacher: [
    { label: 'Overview',      to: '/dashboard',         icon: 'overview' },
    { label: 'My Plans',      to: '/dashboard/plans',   icon: 'plans'    },
    { label: 'Create Plan',   to: '/dashboard/create',  icon: 'create'   },
    { label: 'Search',        to: '/dashboard/search',  icon: 'search'   },
  ],
  HOD: [
    { label: 'Overview',      to: '/dashboard',         icon: 'overview' },
    { label: 'All Plans',     to: '/dashboard/plans',   icon: 'plans'    },
    { label: 'Review Queue',  to: '/dashboard/review',  icon: 'review'   },
    { label: 'Users',         to: '/dashboard/users',   icon: 'users'    },
    { label: 'Search',        to: '/dashboard/search',  icon: 'search'   },
  ],
  Principal: [
    { label: 'Overview',      to: '/dashboard',         icon: 'overview' },
    { label: 'All Plans',     to: '/dashboard/plans',   icon: 'plans'    },
    { label: 'Users',         to: '/dashboard/users',   icon: 'users'    },
    { label: 'Search',        to: '/dashboard/search',  icon: 'search'   },
  ],
};

const ROLE_BADGE_COLOR = {
  Teacher:   '#10b981',
  HOD:       '#f59e0b',
  Principal: '#6366f1',
};

// ── Component ─────────────────────────────────────────────────────────────────
const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = NAV_BY_ROLE[user?.role] ?? [];
  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="dl-root">
      {/* ── Mobile overlay ── */}
      {sidebarOpen && (
        <div className="dl-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Sidebar ── */}
      <aside className={`dl-sidebar ${sidebarOpen ? 'dl-sidebar--open' : ''}`}>
        {/* Logo */}
        <div className="dl-logo">
          <div className="dl-logo-icon">
            <svg viewBox="0 0 32 32" fill="none">
              <rect x="2" y="4" width="20" height="24" rx="2" fill="currentColor" opacity="0.15"/>
              <rect x="2" y="4" width="20" height="24" rx="2" stroke="currentColor" strokeWidth="1.6"/>
              <path d="M7 11h10M7 15h10M7 19h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
              <circle cx="26" cy="24" r="5" fill="currentColor"/>
              <path d="M24 24l1.5 1.5L28 22" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="dl-logo-text">
            <span className="dl-logo-title">LessonPlan</span>
            <span className="dl-logo-sub">Management</span>
          </div>
          <button className="dl-sidebar-close" onClick={() => setSidebarOpen(false)}>
            <Icon d={ICONS.close} size={16} />
          </button>
        </div>

        {/* User chip */}
        <div className="dl-user-chip">
          <div className="dl-avatar">{initials}</div>
          <div className="dl-user-info">
            <span className="dl-user-name">{user?.firstName} {user?.lastName}</span>
            <span className="dl-role-badge" style={{ background: ROLE_BADGE_COLOR[user?.role] }}>
              {user?.role}
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="dl-nav">
          <span className="dl-nav-section">Navigation</span>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              className={({ isActive }) => `dl-nav-item ${isActive ? 'dl-nav-item--active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon d={ICONS[item.icon]} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <button className="dl-logout" onClick={handleLogout}>
          <Icon d={ICONS.logout} />
          <span>Sign out</span>
        </button>
      </aside>

      {/* ── Main area ── */}
      <div className="dl-main">
        {/* Topbar */}
        <header className="dl-topbar">
          <button className="dl-menu-btn" onClick={() => setSidebarOpen(true)}>
            <Icon d={ICONS.menu} />
          </button>
          <div className="dl-topbar-right">
            <div className="dl-avatar dl-avatar--sm">{initials}</div>
          </div>
        </header>

        {/* Page content */}
        <main className="dl-content">
          <div key={location.pathname} className="dl-content-inner">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;