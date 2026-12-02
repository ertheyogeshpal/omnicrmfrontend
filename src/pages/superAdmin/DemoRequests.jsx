import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import { PhoneCall, MessageCircle, Mail, Calendar, Sparkles } from 'lucide-react';
import { getWhatsAppLink, getMailLink } from '../../utils/commLinks';

const DemoRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDemoRequests = async () => {
    try {
      setLoading(true);
      const res = await api.get('/super-admin/demo-requests');
      setRequests(res.data?.data?.demoRequests || []);
    } catch (err) {
      console.error('Failed to load demo requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDemoRequests();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/super-admin/demo-requests/${id}`, { status });
      setRequests((prev) => prev.map((r) => (r._id === id ? { ...r, status } : r)));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'CONVERTED') return 'badge-success';
    if (status === 'DEMO_GIVEN') return 'badge-info';
    if (status === 'CONTACTED') return 'badge-primary';
    return 'badge-warning';
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={24} color="var(--primary)" />
            <span>Demo Requests</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Leads from Landing Page &quot;Book a Free Demo&quot; — contact them back and share dummy credentials
          </p>
        </div>
        <span className="badge badge-primary" style={{ fontSize: '0.8125rem', padding: '0.4rem 0.85rem' }}>
          {requests.length} Total Requests
        </span>
      </div>

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading demo requests...
        </div>
      ) : requests.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No demo requests received yet.
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="card desktop-table-view">
            <div className="table-container">
              <table className="table-wide">
                <thead>
                  <tr>
                    <th>Prospect Name</th>
                    <th>Contact</th>
                    <th>Company</th>
                    <th>Notes</th>
                    <th>Requested On</th>
                    <th>Status</th>
                    <th>Quick Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req._id}>
                      <td>
                        <strong style={{ color: 'var(--text-main)' }}>{req.name}</strong>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.8125rem', fontWeight: '600' }}>{req.phone}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{req.email}</div>
                      </td>
                      <td>{req.companyName || '-'}</td>
                      <td style={{ maxWidth: '220px', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                        {req.notes || '-'}
                      </td>
                      <td style={{ fontSize: '0.8125rem' }}>
                        {new Date(req.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <select
                          className="form-select"
                          value={req.status}
                          onChange={(e) => handleStatusChange(req._id, e.target.value)}
                          style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem', minWidth: '125px' }}
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="CONTACTED">CONTACTED</option>
                          <option value="DEMO_GIVEN">DEMO GIVEN</option>
                          <option value="CONVERTED">CONVERTED</option>
                        </select>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <a href={`tel:${req.phone}`} className="action-btn-call" title="Call">
                            <PhoneCall size={14} />
                          </a>
                          <a
                            href={getWhatsAppLink(req.phone, `Hello ${req.name}, thank you for booking an OmniCRM demo! Here are your demo details:`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="action-btn-wa"
                            title="WhatsApp"
                          >
                            <MessageCircle size={14} />
                          </a>
                          <a
                            href={getMailLink(req.email, req.name, 'OmniCRM Free Demo')}
                            className="action-btn-mail"
                            title="Email"
                          >
                            <Mail size={14} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards View */}
          <div className="mobile-cards-view">
            {requests.map((req) => (
              <div key={req._id} className="mobile-lead-card" style={{ borderLeft: '4px solid var(--primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                  <div>
                    <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{req.name}</strong>
                    {req.companyName && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{req.companyName}</div>
                    )}
                  </div>
                  <span className={`badge ${getStatusBadge(req.status)}`} style={{ fontSize: '0.6875rem' }}>
                    {req.status}
                  </span>
                </div>

                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  <div>📞 {req.phone} • ✉️ {req.email}</div>
                  {req.notes && <div style={{ marginTop: '0.25rem', color: 'var(--text-main)' }}>Note: {req.notes}</div>}
                  <div style={{ fontSize: '0.72rem', marginTop: '0.25rem' }}>
                    <Calendar size={11} style={{ display: 'inline', marginRight: '3px' }} />
                    {new Date(req.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.6rem' }}>
                  <a href={`tel:${req.phone}`} className="action-btn-call" style={{ flex: 1, justifyContent: 'center' }}>
                    <PhoneCall size={14} /> <span>Call</span>
                  </a>
                  <a
                    href={getWhatsAppLink(req.phone, `Hello ${req.name}, thank you for booking an OmniCRM demo!`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="action-btn-wa"
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    <MessageCircle size={14} /> <span>WhatsApp</span>
                  </a>
                  <a href={getMailLink(req.email, req.name, 'OmniCRM Free Demo')} className="action-btn-mail" style={{ flex: 1, justifyContent: 'center' }}>
                    <Mail size={14} /> <span>Email</span>
                  </a>
                </div>

                <select
                  className="form-select"
                  value={req.status}
                  onChange={(e) => handleStatusChange(req._id, e.target.value)}
                  style={{ width: '100%', fontSize: '0.8125rem' }}
                >
                  <option value="PENDING">Status: PENDING</option>
                  <option value="CONTACTED">Status: CONTACTED</option>
                  <option value="DEMO_GIVEN">Status: DEMO GIVEN</option>
                  <option value="CONVERTED">Status: CONVERTED</option>
                </select>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default DemoRequests;
