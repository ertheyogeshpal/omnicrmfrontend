import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import Modal from '../../components/Modal';
import { Building2, Plus, Search, Calendar, Users, Target, CheckCircle2 } from 'lucide-react';

const TenantsList = () => {
  const [tenants, setTenants] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubOpen, setIsSubOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);

  // Form states
  const [form, setForm] = useState({
    companyName: '',
    ownerName: '',
    email: '',
    phone: '',
    address: '',
    adminPassword: '',
    planId: ''
  });

  const [subForm, setSubForm] = useState({
    planId: '',
    status: 'ACTIVE',
    customDays: 30
  });

  const fetchTenants = async () => {
    try {
      const res = await api.get(`/super-admin/tenants?search=${search}`);
      setTenants(res.data.data.tenants);
    } catch (err) {
      console.error('Failed to fetch tenants:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlans = async () => {
    try {
      const res = await api.get('/super-admin/plans');
      setPlans(res.data.data.plans);
    } catch (err) {
      console.error('Failed to fetch plans:', err);
    }
  };

  useEffect(() => {
    fetchTenants();
    fetchPlans();
  }, [search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/super-admin/tenants', form);
      setIsCreateOpen(false);
      setForm({
        companyName: '',
        ownerName: '',
        email: '',
        phone: '',
        address: '',
        adminPassword: '',
        planId: ''
      });
      fetchTenants();
      alert('Tenant and CRM Administrator created successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating tenant');
    }
  };

  const handleUpdateSubscription = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/super-admin/tenants/${selectedTenant._id}/subscription`, subForm);
      setIsSubOpen(false);
      fetchTenants();
      alert('Subscription updated successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating subscription');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.85rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)' }}>
            Organizations & Tenants
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Create and manage company accounts, CRM administrators, and subscriptions
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsCreateOpen(true)}>
          <Plus size={16} />
          <span>New Tenant & Admin</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ position: 'relative', maxWidth: '350px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search by company, owner, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Tenants Table (Desktop) */}
      <div className="card desktop-table-view">
        <div className="table-container">
          <table className="table-wide">
            <thead>
              <tr>
                <th>Company / Business</th>
                <th>Owner / Admin</th>
                <th>Active Plan</th>
                <th>Limits Usage</th>
                <th>Status</th>
                <th>Expiry Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((t) => (
                <tr key={t._id}>
                  <td>
                    <div style={{ fontWeight: '700', color: 'var(--text-main)' }}>{t.companyName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.address || 'No address set'}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: '600' }}>{t.ownerName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.email} | {t.phone}</div>
                  </td>
                  <td>
                    <span className="badge badge-primary">
                      {t.subscription?.planName || 'Standard'}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                      <strong>Members:</strong> {t.stats?.userCount || 0} / {t.subscription?.maxUsers || 5} Seats
                    </div>
                    <div style={{ fontSize: '0.75rem' }}>
                      <strong>Leads:</strong> {t.stats?.leadCount || 0} <span className="badge badge-success" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>Unlimited</span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${t.subscription?.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                      {t.subscription?.status}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8125rem' }}>
                    {new Date(t.subscription?.endDate).toLocaleDateString()}
                  </td>
                  <td>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setSelectedTenant(t);
                        setIsSubOpen(true);
                      }}
                    >
                      <Calendar size={14} />
                      <span>Manage Plan</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tenants Cards (Mobile) */}
      <div className="mobile-cards-view">
        {filteredTenants.map((t) => (
          <div key={t._id} className="mobile-lead-card" style={{ borderLeft: `4px solid ${t.isActive ? '#10b981' : '#ef4444'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
              <div>
                <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{t.companyName}</strong>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.ownerName} • {t.phone}</div>
              </div>
              <span className={`badge ${t.isActive ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.6875rem' }}>
                {t.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>

            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
              <div>✉️ {t.email}</div>
              <div style={{ marginTop: '0.25rem' }}>
                Plan: <span className="badge badge-info">{t.subscription?.planName || 'No Plan'}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleToggleStatus(t)}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                {t.isActive ? 'Disable' : 'Activate'}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setSelectedTenant(t);
                  setAssignForm({
                    planId: t.subscription?.plan?._id || t.subscription?.plan || '',
                    status: t.subscription?.status || 'ACTIVE'
                  });
                  setIsAssignOpen(true);
                }}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Assign Plan
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Tenant Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create New Organization & CRM Admin"
      >
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label className="form-label">Company / Business Name *</label>
            <input
              type="text"
              className="form-input"
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder="e.g. Metro Retailers Pvt Ltd"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Owner / Admin Name *</label>
              <input
                type="text"
                className="form-input"
                required
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                placeholder="e.g. Rakesh Mehta"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number *</label>
              <input
                type="text"
                className="form-input"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="e.g. 9876543210"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Admin Login Email *</label>
              <input
                type="email"
                className="form-input"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="admin@metro.com"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Admin Initial Password *</label>
              <input
                type="password"
                className="form-input"
                required
                minLength={6}
                value={form.adminPassword}
                onChange={(e) => setForm({ ...form, adminPassword: e.target.value })}
                placeholder="Min 6 characters"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Initial Subscription Plan</label>
            <select
              className="form-select"
              value={form.planId}
              onChange={(e) => setForm({ ...form, planId: e.target.value })}
            >
              <option value="">Select Plan (Default: Pro)</option>
              {plans.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} - ₹{p.price} ({p.maxUsers} Users - Unlimited Leads)
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">Address (Optional)</label>
            <input
              type="text"
              className="form-input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="City, State"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Organization
            </button>
          </div>
        </form>
      </Modal>

      {/* Subscription Management Modal */}
      <Modal
        isOpen={isSubOpen}
        onClose={() => setIsSubOpen(false)}
        title={`Manage Subscription: ${selectedTenant?.companyName}`}
      >
        <form onSubmit={handleUpdateSubscription}>
          <div className="form-group">
            <label className="form-label">Select Plan</label>
            <select
              className="form-select"
              value={subForm.planId}
              onChange={(e) => setSubForm({ ...subForm, planId: e.target.value })}
            >
              <option value="">Keep Existing Plan ({selectedTenant?.subscription?.planName})</option>
              {plans.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} - ₹{p.price} ({p.durationDays} days)
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={subForm.status}
                onChange={(e) => setSubForm({ ...subForm, status: e.target.value })}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="TRIAL">TRIAL</option>
                <option value="EXPIRED">EXPIRED</option>
                <option value="SUSPENDED">SUSPENDED</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Extend Days</label>
              <input
                type="number"
                className="form-input"
                value={subForm.customDays}
                onChange={(e) => setSubForm({ ...subForm, customDays: Number(e.target.value) })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsSubOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Subscription
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TenantsList;
