import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './pages/auth/Login';
import LandingPage from './pages/public/LandingPage';
import ProtectedRoute from './components/ProtectedRoute';
import GlobalLoader, { PageLoader } from './components/GlobalLoader';

// Super Admin Pages
import SuperAdminDashboard from './pages/superAdmin/SuperAdminDashboard';
import TenantsList from './pages/superAdmin/TenantsList';
import PlansList from './pages/superAdmin/PlansList';
import PlatformSupportSettings from './pages/superAdmin/PlatformSupportSettings';
import DemoRequests from './pages/superAdmin/DemoRequests';
import PurchasesList from './pages/superAdmin/PurchasesList';
import PlatformAnalytics from './pages/superAdmin/PlatformAnalytics';

// CRM Admin Pages
import CrmAdminDashboard from './pages/crmAdmin/CrmAdminDashboard';
import MySubscription from './pages/crmAdmin/MySubscription';
import ManageUsers from './pages/crmAdmin/ManageUsers';
import ManageLeads from './pages/crmAdmin/ManageLeads';
import PipelineSettings from './pages/crmAdmin/PipelineSettings';
import SupportHelpdesk from './pages/crmAdmin/SupportHelpdesk';
import AdminProfile from './pages/crmAdmin/AdminProfile';
import ManageServices from './pages/crmAdmin/ManageServices';
import LeadGroups from './pages/crmAdmin/LeadGroups';
import EmployeeDetail from './pages/crmAdmin/EmployeeDetail';

// CRM User Pages
import UserDashboard from './pages/crmUser/UserDashboard';
import MyLeads from './pages/crmUser/MyLeads';
import FollowUpCalendar from './pages/crmUser/FollowUpCalendar';

// Root redirector based on authentication and role
const RootRedirect = () => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return <PageLoader />;
  if (!isAuthenticated) return <LandingPage />;

  if (user.role === 'SUPER_ADMIN') return <Navigate to="/super-admin" replace />;
  if (user.role === 'CRM_ADMIN') return <Navigate to="/admin" replace />;
  return <Navigate to="/user" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <GlobalLoader />
        <Routes>
          {/* Public Authentication Route */}
          <Route path="/login" element={<Login />} />

          {/* Super Admin Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
            <Route path="/super-admin" element={<SuperAdminDashboard />} />
            <Route path="/super-admin/tenants" element={<TenantsList />} />
            <Route path="/super-admin/plans" element={<PlansList />} />
            <Route path="/super-admin/purchases" element={<PurchasesList />} />
            <Route path="/super-admin/analytics" element={<PlatformAnalytics />} />
            <Route path="/super-admin/demo-requests" element={<DemoRequests />} />
            <Route path="/super-admin/support-settings" element={<PlatformSupportSettings />} />
          </Route>

          {/* CRM Admin (Tenant Owner) Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['CRM_ADMIN']} />}>
            <Route path="/admin" element={<CrmAdminDashboard />} />
            <Route path="/admin/subscription" element={<MySubscription />} />
            <Route path="/admin/users" element={<ManageUsers />} />
            <Route path="/admin/users/:id" element={<EmployeeDetail />} />
            <Route path="/admin/leads" element={<ManageLeads />} />
            <Route path="/admin/calendar" element={<FollowUpCalendar isAdmin />} />
            <Route path="/admin/lead-groups" element={<LeadGroups />} />
            <Route path="/admin/services" element={<ManageServices />} />
            <Route path="/admin/pipeline-settings" element={<PipelineSettings />} />
            <Route path="/admin/support" element={<SupportHelpdesk />} />
            <Route path="/admin/profile" element={<AdminProfile />} />
          </Route>

          {/* CRM User (Telecaller / Sales Agent) Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['CRM_USER']} />}>
            <Route path="/user" element={<UserDashboard />} />
            <Route path="/user/pending" element={<MyLeads key="pending" initialTab="PENDING" pageTitle="Pending Leads" />} />
            <Route path="/user/follow-ups" element={<MyLeads key="followups" initialTab="FOLLOW_UP" pageTitle="Follow-Ups & Reminders" />} />
            <Route path="/user/won" element={<MyLeads key="won" initialTab="CLOSED_WON" pageTitle="Won Leads" />} />
            <Route path="/user/lost" element={<MyLeads key="lost" initialTab="CLOSED_LOST" pageTitle="Closed / Lost Leads" />} />
            <Route path="/user/leads" element={<MyLeads key="all" initialTab="ALL" pageTitle="All Assigned Leads" />} />
            <Route path="/user/calendar" element={<FollowUpCalendar />} />
          </Route>

          {/* Default Route */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
