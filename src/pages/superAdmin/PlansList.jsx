import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import Modal from '../../components/Modal';
import { CreditCard, Check, Plus, Tag, Calendar, Users, Target, Sparkles, Percent, Pencil } from 'lucide-react';

const PlansList = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [filterCycle, setFilterCycle] = useState('ALL'); // 'ALL' | 'MONTHLY' | 'YEARLY'

  const [form, setForm] = useState({
    name: '',
    code: '',
    description: '',
    mrp: '',
    price: '',
    billingCycle: 'MONTHLY',
    durationDays: 30,
    maxUsers: 5,
    features: ''
  });

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const res = await api.get('/super-admin/plans');
      setPlans(res.data.data.plans || []);
    } catch (err) {
      console.error('Failed to fetch plans:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleCycleChange = (cycle) => {
    const days = cycle === 'YEARLY' ? 365 : cycle === 'HOURLY' ? 0.0417 : cycle === 'MONTHLY' ? 30 : form.durationDays;
    setForm((prev) => ({
      ...prev,
      billingCycle: cycle,
      durationDays: days
    }));
  };

  const resetForm = () => {
    setEditingPlanId(null);
    setForm({
      name: '',
      code: '',
      description: '',
      mrp: '',
      price: '',
      billingCycle: 'MONTHLY',
      durationDays: 30,
      maxUsers: 5,
      features: ''
    });
  };

  const openEditModal = (plan) => {
    setEditingPlanId(plan._id);
    setForm({
      name: plan.name || '',
      code: plan.code || '',
      description: plan.description || '',
      mrp: plan.mrp || '',
      price: plan.price || '',
      billingCycle: plan.billingCycle || 'MONTHLY',
      durationDays: plan.durationDays || 30,
      maxUsers: plan.maxUsers || 5,
      features: Array.isArray(plan.features) ? plan.features.join(', ') : ''
    });
    setIsOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        mrp: form.mrp ? Number(form.mrp) : Number(form.price),
        price: Number(form.price),
        durationDays: Number(form.durationDays),
        maxUsers: Number(form.maxUsers),
        features: form.features.split(',').map((f) => f.trim()).filter(Boolean)
      };

      if (editingPlanId) {
        await api.put(`/super-admin/plans/${editingPlanId}`, payload);
        alert('Subscription plan updated successfully!');
      } else {
        await api.post('/super-admin/plans', payload);
        alert('Subscription plan created successfully!');
      }
      setIsOpen(false);
      resetForm();
      fetchPlans();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving plan');
    }
  };

  const filteredPlans = plans.filter((p) => {
    if (filterCycle === 'ALL') return true;
    return p.billingCycle === filterCycle || (filterCycle === 'MONTHLY' && p.durationDays <= 90) || (filterCycle === 'YEARLY' && p.durationDays > 90);
  });

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CreditCard size={24} color="var(--primary)" />
            <span>Subscription Plans</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Configure CRM tiers, MRP & Selling Prices, Monthly/Yearly cycles, and team limits
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => { resetForm(); setIsOpen(true); }} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <Plus size={16} />
          <span>New Subscription Plan</span>
        </button>
      </div>

      {/* Cycle Filter Tabs */}
      <div className="tabs" style={{ marginBottom: '1.5rem' }}>
        <button
          className={`tab-btn ${filterCycle === 'ALL' ? 'active' : ''}`}
          onClick={() => setFilterCycle('ALL')}
        >
          <span>All Plans ({plans.length})</span>
        </button>
        <button
          className={`tab-btn ${filterCycle === 'MONTHLY' ? 'active' : ''}`}
          onClick={() => setFilterCycle('MONTHLY')}
        >
          <span>Monthly Plans</span>
        </button>
        <button
          className={`tab-btn ${filterCycle === 'YEARLY' ? 'active' : ''}`}
          onClick={() => setFilterCycle('YEARLY')}
        >
          <span>Yearly Plans</span>
        </button>
      </div>

      {/* Plan Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.5rem' }}>
        {filteredPlans.map((p) => {
          const discountPercent = p.mrp && p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

          return (
            <div key={p._id} className="card" style={{ padding: '1.5rem', position: 'relative', display: 'flex', flexDirection: 'column' }}>
              {/* Top Header: Name + Badges */}
              <div style={{ marginBottom: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>{p.name}</h3>
                  <span className="badge badge-info" style={{ fontSize: '0.6875rem', fontWeight: '700' }}>
                    {p.billingCycle || (p.durationDays >= 365 ? 'YEARLY' : 'MONTHLY')}
                  </span>
                </div>
                <span className="badge badge-primary" style={{ fontSize: '0.6875rem' }}>{p.code}</span>
              </div>

              {/* Dedicated Price Row */}
              <div style={{ marginBottom: '1rem', paddingBottom: '0.85rem', borderBottom: '1px solid #f1f5f9' }}>
                {p.mrp > p.price && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.2rem' }}>
                    <span style={{ fontSize: '0.8125rem', textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                      ₹{p.mrp.toLocaleString('en-IN')}
                    </span>
                    {discountPercent > 0 && (
                      <span className="badge badge-success" style={{ fontSize: '0.65rem', padding: '0.15rem 0.45rem' }}>
                        {discountPercent}% OFF
                      </span>
                    )}
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
                  <span style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--primary)' }}>
                    ₹{Number(p.price || 0).toLocaleString('en-IN')}
                  </span>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                    / {p.billingCycle === 'HOURLY' ? 'Hour' : p.billingCycle === 'YEARLY' || p.durationDays >= 365 ? 'Year' : 'Month'}
                  </span>
                </div>
              </div>

              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '1.25rem', minHeight: '38px' }}>
                {p.description || 'Standard multi-tenant CRM package.'}
              </p>

              <div style={{
                background: 'var(--bg-main)',
                borderRadius: '8px',
                padding: '0.875rem',
                marginBottom: '1.25rem',
                fontSize: '0.8125rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
                  <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Users size={14} /> Team Seats Limit:
                  </span>
                  <strong>{p.maxUsers} Users</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Target size={14} /> Leads Capacity:
                  </span>
                  <span className="badge badge-success" style={{ fontWeight: '700' }}>Unlimited Leads</span>
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  Included Features
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                  {p.features?.map((f, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-main)' }}>
                      <Check size={14} color="var(--success)" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => openEditModal(p)}
                style={{ width: '100%', justifyContent: 'center', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginTop: 'auto' }}
              >
                <Pencil size={14} />
                <span>Edit Plan</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Plan Modal */}
      <Modal isOpen={isOpen} onClose={() => { setIsOpen(false); resetForm(); }} title={editingPlanId ? 'Edit Subscription Plan' : 'Create New Subscription Plan'}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Plan Name *</label>
              <input
                type="text"
                className="form-input"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Growth Pro"
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Plan Code *</label>
              <input
                type="text"
                className="form-input"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="e.g. PRO"
              />
            </div>
          </div>

          {/* Billing Cycle Selector */}
          <div className="form-group">
            <label className="form-label">Billing Cycle *</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <button
                type="button"
                className={`btn btn-sm ${form.billingCycle === 'MONTHLY' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handleCycleChange('MONTHLY')}
              >
                Monthly
              </button>
              <button
                type="button"
                className={`btn btn-sm ${form.billingCycle === 'YEARLY' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handleCycleChange('YEARLY')}
              >
                Yearly
              </button>
              <button
                type="button"
                className={`btn btn-sm ${form.billingCycle === 'HOURLY' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handleCycleChange('HOURLY')}
              >
                1 Hour (Test)
              </button>
            </div>
          </div>

          {/* Pricing Grid: MRP vs Selling Price */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">MRP (Original ₹)</label>
              <input
                type="number"
                className="form-input"
                min="0"
                value={form.mrp}
                onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                placeholder="e.g. 2999"
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Strikethrough price</span>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Selling Price (₹) *</label>
              <input
                type="number"
                className="form-input"
                required
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="e.g. 1499"
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Actual payable price</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Max CRM Members (Team Seats) *</label>
              <input
                type="number"
                className="form-input"
                required
                min="1"
                value={form.maxUsers}
                onChange={(e) => setForm({ ...form, maxUsers: Number(e.target.value) })}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Seats quota for team members</span>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Client Leads Quota</label>
              <input
                type="text"
                className="form-input"
                disabled
                value="Unlimited Leads"
                style={{ background: 'var(--bg-main)', cursor: 'not-allowed', color: 'var(--success)', fontWeight: '700' }}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Guaranteed unlimited leads</span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Plan Description</label>
            <input
              type="text"
              className="form-input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="e.g. Ideal for growing sales organizations and field telecallers."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Included Features (Comma-separated)</label>
            <input
              type="text"
              className="form-input"
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
              placeholder="e.g. Up to 10 Team Members, Unlimited Leads, Direct Call & WhatsApp, Excel Bulk Import"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Plan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PlansList;
