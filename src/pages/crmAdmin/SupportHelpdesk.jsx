import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import {
  Phone,
  MessageCircle,
  Mail,
  Clock,
  MapPin,
  HelpCircle,
  Send,
  CheckCircle2,
  AlertCircle,
  LifeBuoy,
  ChevronDown,
  ChevronUp,
  FileQuestion,
  Headphones,
  ShieldCheck,
  Sparkles,
  Ticket
} from 'lucide-react';
import { getTelLink, getWhatsAppLink, getMailLink } from '../../utils/commLinks';

const SupportHelpdesk = () => {
  const [supportData, setSupportData] = useState({
    phone: '+91 98765 43210',
    whatsapp: '+91 98765 43210',
    email: 'support@omnicrm.in',
    emergencyPhone: '+91 98111 22233',
    hours: 'Monday – Saturday: 9:30 AM – 7:00 PM IST',
    address: 'OmniCRM HQ, Cyber City, Sector 62, Noida, NCR, India - 201309',
    notice: 'Our technical support team is active and ready to assist you.',
    faqs: []
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('CONTACT'); // 'CONTACT' | 'FAQS' | 'MY_TICKETS'

  // Ticket Form State
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    category: 'Technical Issue',
    priority: 'NORMAL',
    message: ''
  });
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [myTickets, setMyTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);

  // FAQ Accordion State
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const fetchSupportInfo = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/support');
      if (res.data?.data?.support) {
        setSupportData(res.data.data.support);
      }
    } catch (err) {
      console.error('Failed to load support settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyTickets = async () => {
    try {
      setLoadingTickets(true);
      const res = await api.get('/admin/support/tickets');
      setMyTickets(res.data?.data?.tickets || []);
    } catch (err) {
      console.error('Failed to load tickets:', err);
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    fetchSupportInfo();
    fetchMyTickets();
  }, []);

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!ticketForm.subject.trim() || !ticketForm.message.trim()) {
      alert('Please fill in subject and detailed message');
      return;
    }

    try {
      setSubmittingTicket(true);
      const res = await api.post('/admin/support/ticket', ticketForm);
      alert(res.data?.message || 'Support ticket submitted successfully!');
      setTicketForm({
        subject: '',
        category: 'Technical Issue',
        priority: 'NORMAL',
        message: ''
      });
      fetchMyTickets();
      setActiveTab('MY_TICKETS');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit support request');
    } finally {
      setSubmittingTicket(false);
    }
  };

  const cleanPhone = (supportData.phone || '').replace(/\D/g, '');
  const cleanWhatsApp = (supportData.whatsapp || '').replace(/\D/g, '');

  return (
    <div>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)',
        borderRadius: '16px',
        padding: '2rem 2.25rem',
        color: '#ffffff',
        marginBottom: '2rem',
        boxShadow: '0 10px 25px -5px rgba(67, 56, 202, 0.25)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '750px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(255, 255, 255, 0.15)',
            backdropFilter: 'blur(8px)',
            padding: '0.35rem 0.85rem',
            borderRadius: '999px',
            fontSize: '0.75rem',
            fontWeight: '700',
            marginBottom: '1rem',
            letterSpacing: '0.04em'
          }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4ade80' }} />
            <span>CUSTOMER SUPPORT & HELPDESK</span>
          </div>

          <h1 style={{ fontSize: '1.875rem', fontWeight: '800', lineHeight: 1.25, marginBottom: '0.625rem' }}>
            We're Here to Help You Succeed
          </h1>
          <p style={{ color: '#e0e7ff', fontSize: '0.9375rem', lineHeight: 1.6, margin: 0 }}>
            Connect directly with our dedicated technical team, reach us via WhatsApp or phone, or browse through step-by-step CRM guides.
          </p>
        </div>

        {/* Notice Bar */}
        {supportData.notice && (
          <div style={{
            marginTop: '1.25rem',
            background: 'rgba(255, 255, 255, 0.12)',
            borderRadius: '10px',
            padding: '0.75rem 1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            fontSize: '0.8125rem',
            color: '#f8fafc'
          }}>
            <Sparkles size={16} color="#fbbf24" style={{ flexShrink: 0 }} />
            <span>{supportData.notice}</span>
          </div>
        )}
      </div>

      {/* 4 Dynamic Quick Contact Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        {/* Card 1: Direct Phone Call */}
        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: '#ecfdf5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#059669',
              marginBottom: '1rem'
            }}>
              <Phone size={22} />
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.25rem' }}>
              Helpline Support
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.875rem' }}>
              Direct call assistance for urgent technical & account queries.
            </p>
            <div style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '1.25rem' }}>
              {supportData.phone}
            </div>
          </div>
          <a
            href={getTelLink(supportData.phone)}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', textDecoration: 'none' }}
          >
            <Phone size={15} />
            <span>Call Now</span>
          </a>
        </div>

        {/* Card 2: WhatsApp Chat */}
        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: '#f0fdf4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#16a34a',
              marginBottom: '1rem'
            }}>
              <MessageCircle size={22} />
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.25rem' }}>
              WhatsApp Assistance
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.875rem' }}>
              Chat directly with our support executive for quick answers.
            </p>
            <div style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '1.25rem' }}>
              {supportData.whatsapp}
            </div>
          </div>
          <a
            href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent('Hi OmniCRM Support Team, I need assistance with our CRM account.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="action-btn-whatsapp"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.625rem 1rem', textDecoration: 'none', borderRadius: '8px', fontWeight: '700' }}
          >
            <MessageCircle size={16} />
            <span>Chat on WhatsApp</span>
          </a>
        </div>

        {/* Card 3: Official Email */}
        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: '#eff6ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563eb',
              marginBottom: '1rem'
            }}>
              <Mail size={22} />
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.25rem' }}>
              Official Email
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.875rem' }}>
              For formal escalations, billing invoices, and audit requests.
            </p>
            <div style={{ fontSize: '0.9375rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '1.25rem', wordBreak: 'break-all' }}>
              {supportData.email}
            </div>
          </div>
          <a
            href={getMailLink(supportData.email, 'OmniCRM Support Request')}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', textDecoration: 'none' }}
          >
            <Mail size={15} />
            <span>Send Email</span>
          </a>
        </div>

        {/* Card 4: Working Hours & Location */}
        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: '#faf5ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#9333ea',
              marginBottom: '1rem'
            }}>
              <Clock size={22} />
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.25rem' }}>
              Operating Hours & HQ
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.875rem' }}>
              Standard support hours and physical office location.
            </p>
            <div style={{ fontSize: '0.8125rem', fontWeight: '600', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
              ⏰ {supportData.hours}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
              📍 {supportData.address}
            </div>
          </div>
          <div style={{ paddingTop: '0.75rem' }}>
            <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem' }}>
              <ShieldCheck size={12} /> Verified Enterprise Support
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs: Contact & Tickets | FAQs */}
      <div className="tabs" style={{ marginBottom: '1.5rem' }}>
        <button
          className={`tab-btn ${activeTab === 'CONTACT' ? 'active' : ''}`}
          onClick={() => setActiveTab('CONTACT')}
        >
          <Headphones size={16} />
          <span>Submit Support Ticket</span>
        </button>

        <button
          className={`tab-btn ${activeTab === 'MY_TICKETS' ? 'active' : ''}`}
          onClick={() => setActiveTab('MY_TICKETS')}
        >
          <Ticket size={16} />
          <span>My Support Tickets ({myTickets.length})</span>
        </button>

        <button
          className={`tab-btn ${activeTab === 'FAQS' ? 'active' : ''}`}
          onClick={() => setActiveTab('FAQS')}
        >
          <FileQuestion size={16} />
          <span>Frequently Asked Questions ({supportData.faqs?.length || 0})</span>
        </button>
      </div>

      {/* Tab 1: Submit Support Ticket */}
      {activeTab === 'CONTACT' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem' }}>
          {/* Ticket Submission Form */}
          <div className="card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
              <LifeBuoy size={22} color="var(--primary)" />
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '800', margin: 0 }}>
                  Create Support Request
                </h3>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: '0.15rem 0 0' }}>
                  Our team will review your query and provide a resolution directly in your dashboard.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitTicket}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Subject / Issue Summary *</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Need assistance with Excel bulk lead upload format"
                  value={ticketForm.subject}
                  onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Category *</label>
                  <select
                    className="form-select"
                    value={ticketForm.category}
                    onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                  >
                    <option value="Technical Issue">Technical Issue</option>
                    <option value="Billing & Subscription">Billing & Subscription</option>
                    <option value="Lead & Assignment Help">Lead & Assignment Help</option>
                    <option value="Feature Request">Feature Request</option>
                    <option value="Other">Other Query</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Priority Level *</label>
                  <select
                    className="form-select"
                    value={ticketForm.priority}
                    onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}
                  >
                    <option value="NORMAL">Normal Priority</option>
                    <option value="HIGH">High Priority (Blocking)</option>
                    <option value="URGENT">Urgent (Critical)</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Detailed Description / Question *</label>
                <textarea
                  className="form-textarea"
                  rows={4}
                  required
                  placeholder="Describe your question or issue in detail. If applicable, mention the affected lead or employee name..."
                  value={ticketForm.message}
                  onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submittingTicket}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.625rem 1.25rem' }}
                >
                  <Send size={15} />
                  <span>{submittingTicket ? 'Submitting...' : 'Submit Support Request'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Quick Support Guidelines / SLA */}
          <div className="card" style={{ padding: '1.75rem', background: '#f8fafc' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '800', marginBottom: '1rem' }}>
              Support Commitments & SLAs
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontWeight: '700', fontSize: '0.875rem' }}>15-Minute Working Hours Response</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    During Monday – Saturday business hours, queries submitted via ticket or WhatsApp receive an initial response within 15 minutes.
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontWeight: '700', fontSize: '0.875rem' }}>Zero Data Loss Guarantee</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    All client lead databases are automatically backed up in real-time with isolated multi-tenant architecture.
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontWeight: '700', fontSize: '0.875rem' }}>Dedicated Account Assistance</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Growth and Enterprise subscribers receive priority escalation and custom employee onboarding sessions.
                  </div>
                </div>
              </div>

              <div style={{
                marginTop: '0.5rem',
                padding: '1rem',
                background: '#ffffff',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '0.8125rem'
              }}>
                <div style={{ fontWeight: '700', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                  Need Immediate Emergency Help?
                </div>
                <div style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  For server-level or active telecalling disruptions:
                </div>
                <a
                  href={getTelLink(supportData.emergencyPhone)}
                  style={{ color: 'var(--primary)', fontWeight: '700', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <Phone size={13} /> {supportData.emergencyPhone}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: My Support Tickets */}
      {activeTab === 'MY_TICKETS' && (
        <div className="card">
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '800', margin: 0 }}>
              My Submitted Support Requests
            </h3>
            <button className="btn btn-primary btn-sm" onClick={() => setActiveTab('CONTACT')}>
              + New Request
            </button>
          </div>

          <div className="table-container">
            <table className="table-compact">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Subject & Details</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Submitted At</th>
                  <th>Resolution / Reply</th>
                </tr>
              </thead>
              <tbody>
                {myTickets.map((t) => (
                  <tr key={t._id}>
                    <td>
                      <span className="badge badge-slate" style={{ fontWeight: '700' }}>
                        {t.ticketNumber}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: '700', color: 'var(--text-main)' }}>{t.subject}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px', maxWidth: '300px' }}>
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
                      {t.resolutionReply ? (
                        <div style={{
                          background: '#ecfdf5',
                          border: '1px solid #a7f3d0',
                          borderRadius: '6px',
                          padding: '0.4rem 0.6rem',
                          fontSize: '0.75rem',
                          color: '#065f46',
                          maxWidth: '260px'
                        }}>
                          <strong>Team Reply:</strong> {t.resolutionReply}
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Under review by technical team
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {myTickets.length === 0 && !loadingTickets && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-muted)' }}>
                      No support tickets submitted yet. If you need any assistance, click "Submit Support Ticket" above.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Frequently Asked Questions (FAQ) */}
      {activeTab === 'FAQS' && (
        <div style={{ maxWidth: '840px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '0.35rem' }}>
              Frequently Asked Questions
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Quick answers to common questions about lead assignments, custom pipelines, quotas, and imports.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            {(supportData.faqs || []).map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="card"
                  style={{
                    padding: 0,
                    overflow: 'hidden',
                    border: isOpen ? '1px solid var(--primary)' : '1px solid var(--border)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    style={{
                      width: '100%',
                      padding: '1.125rem 1.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: isOpen ? '#f8fafc' : '#ffffff',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <HelpCircle size={18} color="var(--primary)" style={{ flexShrink: 0 }} />
                      <span style={{ fontSize: '0.9375rem', fontWeight: '700', color: 'var(--text-main)' }}>
                        {faq.question}
                      </span>
                    </div>
                    {isOpen ? <ChevronUp size={18} color="var(--primary)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
                  </button>

                  {isOpen && (
                    <div style={{
                      padding: '1rem 1.25rem 1.25rem',
                      background: '#ffffff',
                      fontSize: '0.875rem',
                      lineHeight: 1.6,
                      color: 'var(--text-muted)',
                      borderTop: '1px solid #f1f5f9'
                    }}>
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SupportHelpdesk;
