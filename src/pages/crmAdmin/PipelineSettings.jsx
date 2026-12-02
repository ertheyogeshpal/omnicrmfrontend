import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import Modal from '../../components/Modal';
import {
  SlidersHorizontal,
  Plus,
  Trash2,
  Clock,
  Sparkles
} from 'lucide-react';

const COLOR_PRESETS = [
  { label: 'Amber / Pending', color: '#f59e0b' },
  { label: 'Sky Blue / Follow-up', color: '#0284c7' },
  { label: 'Indigo / In Progress', color: '#4f46e5' },
  { label: 'Purple / Quotation', color: '#8b5cf6' },
  { label: 'Emerald / Won', color: '#10b981' },
  { label: 'Rose / Lost', color: '#ef4444' },
  { label: 'Slate / General', color: '#64748b' }
];

const PipelineSettings = () => {
  const [loading, setLoading] = useState(true);
  const [leadStatuses, setLeadStatuses] = useState([]);

  // New Status Modal
  const [isAddStatusOpen, setIsAddStatusOpen] = useState(false);
  const [statusForm, setStatusForm] = useState({
    name: '',
    label: '',
    category: 'FOLLOW_UP',
    color: '#0284c7'
  });

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/pipeline-settings');
      setLeadStatuses(res.data.data.leadStatuses || []);
    } catch (err) {
      console.error('Failed to load pipeline settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleCreateStatus = async (e) => {
    e.preventDefault();
    if (!statusForm.label.trim()) {
      alert('Please enter status name');
      return;
    }
    const autoName = statusForm.label.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    try {
      const res = await api.post('/admin/pipeline-settings/statuses', {
        label: statusForm.label.trim(),
        name: autoName,
        category: statusForm.category,
        color: statusForm.color
      });
      setLeadStatuses(res.data.data.leadStatuses);
      setIsAddStatusOpen(false);
      setStatusForm({
        name: '',
        label: '',
        category: 'FOLLOW_UP',
        color: '#0284c7'
      });
      alert('Custom lead stage status created successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating status');
    }
  };

  const handleDeleteStatus = async (statusName) => {
    if (!window.confirm(`Are you sure you want to remove the status '${statusName}'?`)) return;
    try {
      const res = await api.delete(`/admin/pipeline-settings/statuses/${statusName}`);
      setLeadStatuses(res.data.data.leadStatuses);
      alert('Status removed successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting status');
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <SlidersHorizontal size={24} color="var(--primary)" />
            <span>Pipeline Stages & Statuses</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Admin settings to customize and create lead stages and status workflows for telecallers
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => setIsAddStatusOpen(true)}>
          <Plus size={16} />
          <span>New Custom Status</span>
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading dynamic configuration...
        </div>
      ) : (
        <div>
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
            <Sparkles size={20} color="var(--primary)" />
            <div style={{ fontSize: '0.875rem', color: '#1e3a8a' }}>
              <strong>Dynamic Pipeline Stages:</strong> You can add your own custom status stages (e.g. Quotation Sent, Site Visit Scheduled, Under Review). When telecallers update a lead, these statuses will appear dynamically in their dropdowns and category tabs.
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
            gap: '1rem'
          }}>
            {leadStatuses.map((st) => (
              <div
                key={st.name}
                className="card"
                style={{
                  padding: '1.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderLeft: `5px solid ${st.color || 'var(--primary)'}`
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: st.color || '#4f46e5'
                    }} />
                    <strong style={{ fontSize: '0.9375rem', color: 'var(--text-main)' }}>
                      {st.label || st.name}
                    </strong>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.35rem' }}>
                    <span className={`badge ${
                      st.category === 'CLOSED_WON' ? 'badge-success' :
                      st.category === 'FOLLOW_UP' ? 'badge-info' :
                      st.category === 'CLOSED_LOST' ? 'badge-danger' : 'badge-warning'
                    }`} style={{ fontSize: '0.6875rem' }}>
                      Category: {st.category === 'FOLLOW_UP' ? 'Follow Up' : st.category === 'PENDING' ? 'Pending' : st.category === 'CLOSED_WON' ? 'Closed Won' : 'Closed Lost'}
                    </span>
                  </div>
                </div>

                <div>
                  {['PENDING', 'FOLLOW_UP', 'CLOSED_WON'].includes(st.name) ? (
                    <span className="badge badge-slate" style={{ fontSize: '0.6875rem' }}>
                      Core System
                    </span>
                  ) : (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleDeleteStatus(st.name)}
                      style={{ color: 'var(--danger)' }}
                      title="Delete Status"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Custom Status Modal */}
      <Modal
        isOpen={isAddStatusOpen}
        onClose={() => setIsAddStatusOpen(false)}
        title="Create Custom Lead Stage Status"
      >
        <form onSubmit={handleCreateStatus}>
          {/* Quick Suggestions for Status of Lead */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Sparkles size={14} color="var(--primary)" />
              <span>Suggested Stages (Click to Autofill)</span>
            </label>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
              {[
                { label: 'Quotation Sent', category: 'FOLLOW_UP', color: '#8b5cf6' },
                { label: 'Site Visit Scheduled', category: 'FOLLOW_UP', color: '#0284c7' },
                { label: 'Demo Completed', category: 'FOLLOW_UP', color: '#4f46e5' },
                { label: 'Payment Pending', category: 'FOLLOW_UP', color: '#f59e0b' },
                { label: 'Under Review', category: 'FOLLOW_UP', color: '#64748b' },
                { label: 'Document Collection', category: 'FOLLOW_UP', color: '#0284c7' },
                { label: 'High Price / Negotiating', category: 'CLOSED_LOST', color: '#ef4444' }
              ].map((sug) => (
                <button
                  type="button"
                  key={sug.label}
                  onClick={() => {
                    const autoName = sug.label.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_');
                    setStatusForm({
                      name: autoName,
                      label: sug.label,
                      category: sug.category,
                      color: sug.color
                    });
                  }}
                  style={{
                    padding: '0.25rem 0.55rem',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    background: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: sug.color }} />
                  <span>+ {sug.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Status Name *</label>
            <input
              type="text"
              className="form-input"
              required
              placeholder="e.g. Quotation Sent, Site Visit Scheduled, Under Review..."
              value={statusForm.label}
              onChange={(e) => {
                const label = e.target.value;
                const autoName = label.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
                setStatusForm({ ...statusForm, label, name: autoName });
              }}
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Ye status name dropdowns aur leads ke stage badges me show hoga.
            </span>
          </div>

          <div className="form-group">
            <label className="form-label">Pipeline Stage Category *</label>
            <select
              className="form-select"
              value={statusForm.category}
              onChange={(e) => setStatusForm({ ...statusForm, category: e.target.value })}
            >
              <option value="PENDING">Pending (New Inquiries tab)</option>
              <option value="FOLLOW_UP">Follow Up (Active Discussion tab)</option>
              <option value="CLOSED_WON">Closed Won (Successful Converted tab)</option>
              <option value="CLOSED_LOST">Closed Lost (Not Interested tab)</option>
            </select>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Controls which tab this lead appears in on user dashboard.
            </span>
          </div>

          <div className="form-group">
            <label className="form-label">Badge Color Theme</label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
              {COLOR_PRESETS.map((p) => (
                <button
                  type="button"
                  key={p.color}
                  onClick={() => setStatusForm({ ...statusForm, color: p.color })}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.35rem 0.6rem',
                    borderRadius: '6px',
                    border: statusForm.color === p.color ? `2px solid ${p.color}` : '1px solid var(--border)',
                    background: statusForm.color === p.color ? '#f1f5f9' : '#ffffff',
                    cursor: 'pointer',
                    fontSize: '0.75rem'
                  }}
                >
                  <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: p.color }} />
                  <span>{p.label.split(' / ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsAddStatusOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Status
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PipelineSettings;
