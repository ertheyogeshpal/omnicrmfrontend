import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import Modal from '../../components/Modal';
import { Package, Plus, Trash2, IndianRupee, Sparkles } from 'lucide-react';

const ManageServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: ''
  });

  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/services');
      setServices(res.data?.data?.services || []);
    } catch (err) {
      console.error('Failed to load services:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      alert('Product / Service name is required');
      return;
    }
    try {
      setSubmitting(true);
      const res = await api.post('/admin/services', {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price) || 0
      });
      setServices(res.data?.data?.services || []);
      setIsAddOpen(false);
      setForm({ name: '', description: '', price: '' });
      alert('Product / Service added successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding product/service');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteService = async (name) => {
    if (!window.confirm(`Are you sure you want to remove "${name}"?`)) return;
    try {
      const res = await api.delete(`/admin/services/${encodeURIComponent(name)}`);
      setServices(res.data?.data?.services || []);
      alert('Product / Service removed successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Error removing product/service');
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Package size={24} color="var(--primary)" />
            <span>Products & Services</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Manage your organization&apos;s products and services catalog for lead inquiries
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => setIsAddOpen(true)}>
          <Plus size={16} />
          <span>Add Product / Service</span>
        </button>
      </div>

      {/* Info Banner */}
      <div style={{
        background: '#eff6ff',
        border: '1px solid #bfdbfe',
        borderRadius: '10px',
        padding: '1rem',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem'
      }}>
        <Sparkles size={20} color="var(--primary)" style={{ flexShrink: 0 }} />
        <div style={{ fontSize: '0.875rem', color: '#1e3a8a' }}>
          <strong>Organization Catalog:</strong> Products &amp; services added here appear in lead creation dropdowns so your team can tag every inquiry accurately.
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading products &amp; services...
        </div>
      ) : services.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No products or services added yet. Click &quot;Add Product / Service&quot; to create your catalog.
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
          gap: '1rem'
        }}>
          {services.map((srv, idx) => (
            <div
              key={srv._id || srv.name || idx}
              className="card"
              style={{
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '0.75rem',
                borderLeft: '4px solid var(--primary)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.4rem' }}>
                  <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>
                    {srv.name}
                  </strong>
                  {srv.price > 0 && (
                    <span className="badge badge-success" style={{ fontSize: '0.75rem', fontWeight: '700', whiteSpace: 'nowrap' }}>
                      <IndianRupee size={12} style={{ display: 'inline' }} />
                      {Number(srv.price).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                  {srv.description || 'No description provided.'}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleDeleteService(srv.name)}
                  style={{ color: 'var(--danger)' }}
                  title="Remove Product / Service"
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Product / Service Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add Product / Service"
      >
        <form onSubmit={handleAddService}>
          <div className="form-group">
            <label className="form-label">Product / Service Name *</label>
            <input
              type="text"
              className="form-input"
              required
              placeholder="e.g. Website Development, Solar Panel 5kW, GST Filing..."
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Price (₹) (Optional)</label>
            <input
              type="number"
              className="form-input"
              min="0"
              placeholder="e.g. 15000"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description (Optional)</label>
            <textarea
              className="form-input"
              rows={3}
              placeholder="Brief details about this product or service..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Product / Service'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageServices;
