import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import Modal from '../../components/Modal';
import {
  Phone,
  MessageCircle,
  Mail,
  Clock,
  MapPin,
  Save,
  LifeBuoy,
  Ticket,
  Headphones,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  Send,
  Sparkles
} from 'lucide-react';

const PlatformSupportSettings = () => {
  const [activeTab, setActiveTab] = useState('CONTACTS'); // 'CONTACTS' | 'TICKETS'

  // Settings State
  const [form, setForm] = useState({
    supportPhone: '',
    supportWhatsApp: '',
    supportEmail: '',
    emergencyPhone: '',
    supportHours: '',
    supportAddress: '',
    supportNotice: '',
    faqs: []
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Tickets State
  const [tickets, setTickets] = useState([]);
  const [ticketCounts, setTicketCounts] = useState({ total: 0, open: 0, inProgress: 0, resolved: 0 });
  const [ticketFilter, setTicketFilter] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [resolutionReply, setResolutionReply] = useState('');
  const [ticketStatus, setTicketStatus] = useState('OPEN');
  const [updatingTicket, setUpdatingTicket] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/super-admin/support-settings');
      if (res.data?.data?.settings) {
        setForm(res.data.data.settings);
      }
    } catch (err) {
      console.error('Failed to load support settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTickets = async () => {
    try {
      const res = await api.get(`/super-admin/support-tickets?status=${ticketFilter}`);
      setTickets(res.data?.data?.tickets || []);
      if (res.data?.data?.counts) {
        setTicketCounts(res.data.data.counts);
      }
    } catch (err) {
      console.error('Failed to load tickets:', err);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [ticketFilter]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await api.put('/super-admin/support-settings', form);
      alert('Support contact details and FAQs updated successfully!');
      if (res.data?.data?.settings) {
        setForm(res.data.data.settings);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenTicketModal = (ticket) => {
    setSelectedTicket(ticket);
    setResolutionReply(ticket.resolutionReply || '');
    setTicketStatus(ticket.status || 'OPEN');
  };

  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;

    try {
      setUpdatingTicket(true);
      await api.put(`/super-admin/support-tickets/${selectedTicket._id}`, {
        status: ticketStatus,
        resolutionReply: resolutionReply.trim()
      });
      alert('Ticket updated successfully!');
      setSelectedTicket(null);
      fetchTickets();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating ticket');
    } finally {
      setUpdatingTicket(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading platform support settings...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)' }}>
            Platform Support & Helpdesk Settings
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Control dynamic contact information, helpline numbers, FAQs, and respond to tenant support tickets.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: '1.5rem' }}>
        <button
          className={`tab-btn ${activeTab === 'CONTACTS' ? 'active' : ''}`}
          onClick={() => setActiveTab('CONTACTS')}
        >
          <Headphones size={16} />
          <span>Dynamic Contact Details</span>
        </button>

        <button
          className={`tab-btn ${activeTab === 'TICKETS' ? 'active' : ''}`}
          onClick={() => setActiveTab('TICKETS')}
        >
          <Ticket size={16} />
          <span>Tenant Support Tickets ({ticketCounts.open} Open / {ticketCounts.total} Total)</span>
        </button>
      </div>

      {/* Tab 1: Dynamic Contact Details */}
      {activeTab === 'CONTACTS' && (
        <form onSubmit={handleSaveSettings}>
          <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '800', marginBottom: '0.5rem' }}>
              Customer Support Contact Channels
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              These phone numbers, email addresses, and WhatsApp links will be dynamically visible to all Tenant Admins in their Support page.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">
                  <Phone size={14} style={{ display: 'inline', marginRight: '4px' }} /> Customer Helpline Phone *
                </label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="+91 98765 43210"
                  value={form.supportPhone}
                  onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <MessageCircle size={14} style={{ display: 'inline', marginRight: '4px' }} /> WhatsApp Support Number *
                </label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="+91 98765 43210"
                  value={form.supportWhatsApp}
                  onChange={(e) => setForm({ ...form, supportWhatsApp: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Mail size={14} style={{ display: 'inline', marginRight: '4px' }} /> Official Support Email *
                </label>
                <input
                  type="email"
                  className="form-input"
                  required
                  placeholder="support@digicrm.in"
                  value={form.supportEmail}
                  onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Phone size={14} style={{ display: 'inline', marginRight: '4px' }} /> Emergency Escalation Phone
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="+91 98111 22233"
                  value={form.emergencyPhone}
                  onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', marginTop: '1rem' }}>
              <div className="form-group">
                <label className="form-label">
                  <Clock size={14} style={{ display: 'inline', marginRight: '4px' }} /> Support Working Hours *
                </label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="Monday – Saturday: 9:30 AM – 7:00 PM IST"
                  value={form.supportHours}
                  onChange={(e) => setForm({ ...form, supportHours: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <MapPin size={14} style={{ display: 'inline', marginRight: '4px' }} /> Headquarters / Office Address *
                </label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="Tech Center, Sector 62, Noida, NCR, India - 201309"
                  value={form.supportAddress}
                  onChange={(e) => setForm({ ...form, supportAddress: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label className="form-label">
                <Sparkles size={14} style={{ display: 'inline', marginRight: '4px' }} /> Announcement / SLA Notice Banner
              </label>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder="e.g. Our technical support team is active and ready to assist you. Average response time is under 15 minutes."
                value={form.supportNotice}
                onChange={(e) => setForm({ ...form, supportNotice: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.625rem 1.5rem' }}
              >
                <Save size={16} />
                <span>{saving ? 'Saving...' : 'Save Support Settings'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tab 2: Tenant Support Tickets */}
      {activeTab === 'TICKETS' && (
        <div className="card">
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <select
                className="form-select"
                value={ticketFilter}
                onChange={(e) => setTicketFilter(e.target.value)}
                style={{ width: '180px' }}
              >
                <option value="">All Statuses ({ticketCounts.total})</option>
                <option value="OPEN">Open ({ticketCounts.open})</option>
                <option value="IN_PROGRESS">In Progress ({ticketCounts.inProgress})</option>
                <option value="RESOLVED">Resolved ({ticketCounts.resolved})</option>
              </select>
            </div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Showing {tickets.length} tenant support requests
            </div>
          </div>

          <div className="table-container">
            <table className="table-compact">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Tenant / Admin</th>
                  <th>Subject & Details</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t._id}>
                    <td>
                      <span className="badge badge-slate" style={{ fontWeight: '700' }}>
                        {t.ticketNumber}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: '700' }}>{t.tenantName || 'Tenant'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.adminName} ({t.adminEmail})</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '700', color: 'var(--text-main)' }}>{t.subject}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: '280px' }}>
                        {t.message}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-info">{t.category}</span>
                    </td>
                    <td>
                      <span className={`badge ${
                        t.priority === 'URGENT' ? 'badge-danger' :
                        t.priority === 'HIGH' ? 'badge-warning' : 'badge-slate'
                      }`}>
                        {t.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${
                        t.status === 'RESOLVED' ? 'badge-success' :
                        t.status === 'IN_PROGRESS' ? 'badge-info' : 'badge-warning'
                      }`} style={{ fontWeight: '700' }}>
                        {t.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(t.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleOpenTicketModal(t)}
                      >
                        Reply / Resolve
                      </button>
                    </td>
                  </tr>
                ))}
                {tickets.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                      No support tickets match the selected filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Ticket Reply / Resolve Modal */}
      <Modal
        isOpen={Boolean(selectedTicket)}
        onClose={() => setSelectedTicket(null)}
        title={selectedTicket ? `Support Ticket: ${selectedTicket.ticketNumber}` : 'Ticket Details'}
      >
        {selectedTicket && (
          <form onSubmit={handleUpdateTicket}>
            <div style={{
              background: '#f8fafc',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '1rem',
              marginBottom: '1.25rem'
            }}>
              <div style={{ fontWeight: '800', fontSize: '1rem', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                {selectedTicket.subject}
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                From: <strong>{selectedTicket.adminName}</strong> ({selectedTicket.tenantName}) • {selectedTicket.adminEmail}
              </div>
              <div style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                padding: '0.75rem',
                fontSize: '0.875rem',
                color: 'var(--text-main)',
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap'
              }}>
                {selectedTicket.message}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label">Update Ticket Status *</label>
              <select
                className="form-select"
                value={ticketStatus}
                onChange={(e) => setTicketStatus(e.target.value)}
              >
                <option value="OPEN">OPEN (Awaiting response)</option>
                <option value="IN_PROGRESS">IN_PROGRESS (Under investigation)</option>
                <option value="RESOLVED">RESOLVED (Resolution provided)</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Resolution / Team Reply to Tenant</label>
              <textarea
                className="form-textarea"
                rows={4}
                placeholder="Write resolution notes, explanation, or instructions for the tenant admin..."
                value={resolutionReply}
                onChange={(e) => setResolutionReply(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedTicket(null)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={updatingTicket}
              >
                {updatingTicket ? 'Saving...' : 'Update Ticket'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default PlatformSupportSettings;
