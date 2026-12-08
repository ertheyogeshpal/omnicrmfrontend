import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Building2,
  CreditCard,
  Users,
  Target,
  Sparkles,
  SlidersHorizontal,
  Headphones,
  UserCog,
  Package,
  X
} from 'lucide-react';

const Sidebar = ({ isOpen = false, onClose = () => {} }) => {
  const { user } = useAuth();

  const superAdminLinks = [
    { to: '/super-admin', label: 'Platform Overview', icon: <LayoutDashboard size={18} />, end: true },
    { to: '/super-admin/tenants', label: 'Tenants & Admins', icon: <Building2 size={18} /> },
    { to: '/super-admin/plans', label: 'Subscriptions Plans', icon: <CreditCard size={18} /> },
    { to: '/super-admin/purchases', label: 'Paid Orders', icon: <CreditCard size={18} /> },
    { to: '/super-admin/analytics', label: 'Sales & Renewal', icon: <SlidersHorizontal size={18} /> },
    { to: '/super-admin/demo-requests', label: 'Demo Requests', icon: <Sparkles size={18} /> },
    { to: '/super-admin/support-settings', label: 'Support & Helpdesk', icon: <Headphones size={18} /> }
  ];

  const crmAdminLinks = [
    { to: '/admin', label: 'Company Dashboard', icon: <LayoutDashboard size={18} />, end: true },
    { to: '/admin/leads', label: 'Leads & Assignments', icon: <Target size={18} /> },
    { to: '/admin/calendar', label: 'Closed Leads Calendar', icon: <Sparkles size={18} /> },
    { to: '/admin/lead-groups', label: 'Lead Groups', icon: <SlidersHorizontal size={18} /> },
    { to: '/admin/services', label: 'Products & Services', icon: <Package size={18} /> },
    { to: '/admin/users', label: 'Team Members', icon: <Users size={18} /> },
    { to: '/admin/pipeline-settings', label: 'Status & Outcomes', icon: <SlidersHorizontal size={18} /> },
    { to: '/admin/subscription', label: 'My Subscription', icon: <CreditCard size={18} /> },
    { to: '/admin/profile', label: 'Company & Profile', icon: <UserCog size={18} /> },
    { to: '/admin/support', label: 'Help & Support', icon: <Headphones size={18} /> }
  ];

  const crmUserLinks = [
    { to: '/user', label: 'Agent Dashboard', icon: <LayoutDashboard size={18} />, end: true },
    { to: '/user/pending', label: 'Pending Leads', icon: <Target size={18} /> },
    { to: '/user/follow-ups', label: 'Follow-Ups & Reminders', icon: <Sparkles size={18} /> },
    { to: '/user/won', label: 'Won Leads', icon: <Users size={18} /> },
    { to: '/user/lost', label: 'Closed / Lost Leads', icon: <SlidersHorizontal size={18} /> },
    { to: '/user/calendar', label: 'Reminders Calendar', icon: <Sparkles size={18} /> },
    { to: '/user/leads', label: 'All Assigned Leads', icon: <Building2 size={18} /> }
  ];

  let links = [];
  if (user?.role === 'SUPER_ADMIN') links = superAdminLinks;
  else if (user?.role === 'CRM_ADMIN') links = crmAdminLinks;
  else if (user?.role === 'CRM_USER') links = crmUserLinks;

  const content = (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
      <div>
        {/* Mobile Drawer Header with Close Button */}
        <div className="mobile-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontWeight: '800',
              fontSize: '1rem'
            }}>
              O
            </div>
            <div>
              <div style={{ fontWeight: '800', fontSize: '0.9375rem', color: 'var(--text-main)', lineHeight: 1.2 }}>
                Digi<span style={{ color: 'var(--primary)' }}>CRM</span>
              </div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                {user?.role === 'SUPER_ADMIN' ? 'Superadmin Platform' : user?.tenantId?.companyName || 'Sales Workspace'}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: '#f1f5f9',
              border: 'none',
              borderRadius: '6px',
              padding: '0.35rem',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="Close Menu"
          >
            <X size={18} />
          </button>
        </div>

        <div style={{
          padding: '0 0.75rem 0.75rem',
          fontSize: '0.6875rem',
          fontWeight: '700',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: 'var(--text-muted)'
        }}>
          Navigation Menu
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={onClose}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 0.875rem',
                borderRadius: '8px',
                fontSize: '0.875rem',
                fontWeight: '600',
                textDecoration: 'none',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                background: isActive ? 'var(--primary-light)' : 'transparent',
                transition: 'all 0.15s ease'
              })}
            >
              {link.icon}
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {user?.role === 'CRM_ADMIN' && user?.tenantId?.subscription && (
        <div style={{
          background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)',
          border: '1px solid var(--primary-border)',
          borderRadius: '10px',
          padding: '0.875rem',
          margin: '0.5rem 0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginBottom: '0.25rem' }}>
            <Sparkles size={14} color="var(--primary)" />
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary)' }}>
              {user.tenantId.subscription.planName}
            </span>
          </div>
          <p style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
            Status: <strong style={{ color: 'var(--success)' }}>{user.tenantId.subscription.status}</strong>
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="desktop-sidebar">
        {content}
      </aside>

      {/* Mobile Drawer with Overlay */}
      {isOpen && (
        <div className="mobile-drawer-overlay" onClick={onClose}>
          <div className="mobile-drawer-content" onClick={(e) => e.stopPropagation()}>
            {content}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
