import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Target,
  Users,
  SlidersHorizontal,
  UserCog,
  Building2,
  CreditCard,
  Headphones,
  Sparkles
} from 'lucide-react';

const BottomNav = () => {
  const { user } = useAuth();
  if (!user) return null;

  const superAdminNav = [
    { to: '/super-admin', label: 'Overview', icon: <LayoutDashboard size={20} />, end: true },
    { to: '/super-admin/tenants', label: 'Tenants', icon: <Building2 size={20} /> },
    { to: '/super-admin/plans', label: 'Plans', icon: <CreditCard size={20} /> },
    { to: '/super-admin/demo-requests', label: 'Demos', icon: <Sparkles size={20} /> },
    { to: '/super-admin/support-settings', label: 'Support', icon: <Headphones size={20} /> }
  ];

  const crmAdminNav = [
    { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={20} />, end: true },
    { to: '/admin/leads', label: 'Leads', icon: <Target size={20} /> },
    { to: '/admin/users', label: 'Team', icon: <Users size={20} /> },
    { to: '/admin/pipeline-settings', label: 'Pipeline', icon: <SlidersHorizontal size={20} /> },
    { to: '/admin/profile', label: 'Profile', icon: <UserCog size={20} /> }
  ];

  const crmUserNav = [
    { to: '/user', label: 'Dashboard', icon: <LayoutDashboard size={20} />, end: true },
    { to: '/user/leads', label: 'All Leads', icon: <Target size={20} /> },
    { to: '/user/follow-ups', label: 'Follow-Ups', icon: <SlidersHorizontal size={20} /> },
    { to: '/user/won', label: 'Won', icon: <Users size={20} /> }
  ];

  let items = [];
  if (user.role === 'SUPER_ADMIN') items = superAdminNav;
  else if (user.role === 'CRM_ADMIN') items = crmAdminNav;
  else if (user.role === 'CRM_USER') items = crmUserNav;

  return (
    <nav className="mobile-bottom-nav">
      <div className="mobile-bottom-nav-inner">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `mobile-nav-item ${isActive ? 'active' : ''}`
            }
          >
            <div className="mobile-nav-icon">{item.icon}</div>
            <span className="mobile-nav-label">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
