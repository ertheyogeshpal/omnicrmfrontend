import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import { IndianRupee, PhoneCall, MessageCircle, Mail, CheckCircle2, Clock } from 'lucide-react';
import { getWhatsAppLink, getMailLink } from '../../utils/commLinks';

const PurchasesList = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const res = await api.get('/super-admin/purchases');
      setPurchases(res.data?.data?.purchases || []);
    } catch (err) {
      console.error('Failed to load purchases:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/super-admin/purchases/${id}`, { status });
      setPurchases((prev) => prev.map((p) => (p._id === id ? { ...p, status } : p)));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <IndianRupee size={24} color="var(--primary)" />
            <span>Website Payments &amp; Orders</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Razorpay payments from Landing Page — create their Tenant account manually in Tenants &amp; Admins
          </p>
        </div>
        <span className="badge badge-primary" style={{ fontSize: '0.8125rem', padding: '0.4rem 0.85rem' }}>
          {purchases.length} Paid Orders
        </span>
      </div>

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading paid orders...
        </div>
      ) : purchases.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No website payments recorded yet.
        </div>
      ) : (
        <>
          <div className="card desktop-table-view">
            <div className="table-container">
              <table className="table-wide">
              <thead>
                <tr>
                  <th>Customer &amp; Company</th>
                  <th>Contact</th>
                  <th>Plan &amp; Amount</th>
                  <th>Razorpay Payment ID</th>
                  <th>Date</th>
                  <th>Setup Status</th>
                  <th>Contact</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <strong style={{ color: 'var(--text-main)' }}>{p.name}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.companyName}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8125rem', fontWeight: '600' }}>{p.phone}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.email}</div>
                    </td>
                    <td>
                      <span className="badge badge-info">{p.planName}</span>
                      <div style={{ fontWeight: '800', color: '#10b981', marginTop: '0.2rem' }}>
                        ₹{Number(p.amount).toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td>
                      <code style={{ fontSize: '0.75rem', background: '#f1f5f9', padding: '0.2rem 0.45rem', borderRadius: '4px' }}>
                        {p.razorpayPaymentId}
                      </code>
                    </td>
                    <td style={{ fontSize: '0.8125rem' }}>
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <select
                        className="form-select"
                        value={p.status}
                        onChange={(e) => handleStatusChange(p._id, e.target.value)}
                        style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem', minWidth: '150px' }}
                      >
                        <option value="PAID_PENDING_SETUP">Pending Setup</option>
                        <option value="ACCOUNT_CREATED">Account Created</option>
                      </select>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <a href={`tel:${p.phone}`} className="action-btn-call" title="Call">
                          <PhoneCall size={14} />
                        </a>
                        <a
                          href={getWhatsAppLink(p.phone, p.name, p.planName)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="action-btn-whatsapp"
                          title="WhatsApp"
                        >
                          <MessageCircle size={14} />
                        </a>
                        <a
                          href={getMailLink(p.email, p.name, p.planName)}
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

        {/* Mobile App Cards View */}
        <div className="mobile-cards-view">
          {purchases.map((p) => (
            <div key={p._id} className="mobile-lead-card" style={{ borderLeft: '4px solid #10b981' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                <div>
                  <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{p.name}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.companyName}</div>
                </div>
                <strong style={{ color: '#10b981', fontSize: '1rem' }}>
                  ₹{Number(p.amount).toLocaleString('en-IN')}
                </strong>
              </div>

              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                <div><span className="badge badge-info">{p.planName}</span> • {new Date(p.createdAt).toLocaleDateString()}</div>
                <div style={{ marginTop: '0.25rem' }}>📞 {p.phone} • ✉️ {p.email}</div>
                <div style={{ marginTop: '0.25rem', fontSize: '0.72rem' }}>ID: <code>{p.razorpayPaymentId}</code></div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <a href={`tel:${p.phone}`} className="action-btn-call" style={{ flex: 1, justifyContent: 'center', padding: '0.45rem' }}>
                  <PhoneCall size={14} /> <span>Call</span>
                </a>
                <a
                  href={getWhatsAppLink(p.phone, p.name, p.planName)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="action-btn-whatsapp"
                  style={{ flex: 1, justifyContent: 'center', padding: '0.45rem' }}
                >
                  <MessageCircle size={14} /> <span>WhatsApp</span>
                </a>
              </div>

              <select
                className="form-select"
                value={p.status}
                onChange={(e) => handleStatusChange(p._id, e.target.value)}
                style={{ width: '100%', fontSize: '0.8125rem' }}
              >
                <option value="PAID_PENDING_SETUP">Status: Pending Setup</option>
                <option value="ACCOUNT_CREATED">Status: Account Created</option>
              </select>
            </div>
          ))}
        </div>
      </>
      )}
    </div>
  );
};

export default PurchasesList;
