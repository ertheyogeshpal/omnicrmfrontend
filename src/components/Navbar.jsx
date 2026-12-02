import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Building, ShieldCheck, UserCheck, User, UserCog, Menu } from 'lucide-react';

const Navbar = ({ onToggleSidebar = () => {} }) => {
  const { user, logout } = useAuth();

  const getRoleBadge = (role) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return <span className="badge badge-primary"><ShieldCheck size={12} /> SuperAdmin</span>;
      case 'CRM_ADMIN':
        return <span className="badge badge-success"><UserCheck size={12} /> CRM Admin</span>;
      case 'CRM_USER':
        return <span className="badge badge-info"><User size={12} /> Sales Agent</span>;
      default:
        return null;
    }
  };

  return (
    <header className="app-navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* Mobile Hamburger Menu Toggle */}
        <button
          type="button"
          className="mobile-hamburger-btn"
          onClick={onToggleSidebar}
          title="Open Menu"
        >
          <Menu size={20} />
        </button>

        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          fontWeight: '800',
          fontSize: '1.125rem',
          flexShrink: 0
        }}>
          O
        </div>
        <div>
          <h1 style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--text-main)', lineHeight: 1.2, margin: 0 }}>
            Omni<span style={{ color: 'var(--primary)' }}>CRM</span>
          </h1>
          <p className="navbar-subtitle">
            Sales & Leads Workspace
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {user?.tenantId && (
          <Link
            to={user?.role === 'CRM_ADMIN' ? '/admin/profile' : '#'}
            title={user?.role === 'CRM_ADMIN' ? 'Manage Company Branding & Profile' : user.tenantId.companyName}
            className="navbar-tenant-pill"
          >
            <Building size={14} />
            <span className="navbar-tenant-name">{user.tenantId.companyName}</span>
          </Link>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {user?.role === 'CRM_ADMIN' ? (
            <Link to="/admin/profile" title="View Admin Profile" className="navbar-user-info">
              <div style={{ fontSize: '0.8125rem', fontWeight: '700', color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
                {user?.name}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1px' }}>
                {getRoleBadge(user?.role)}
              </div>
            </Link>
          ) : (
            <div className="navbar-user-info">
              <div style={{ fontSize: '0.8125rem', fontWeight: '700', color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
                {user?.name}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1px' }}>
                {getRoleBadge(user?.role)}
              </div>
            </div>
          )}

          {user?.role === 'CRM_ADMIN' && (
            <Link
              to="/admin/profile"
              className="btn btn-secondary btn-sm"
              title="Admin Profile & Settings"
              style={{ padding: '0.45rem', color: 'var(--primary)', flexShrink: 0 }}
            >
              <UserCog size={16} />
            </Link>
          )}

          <button
            onClick={logout}
            className="btn btn-secondary btn-sm"
            title="Sign out"
            style={{ padding: '0.45rem', color: 'var(--danger)', flexShrink: 0 }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
