import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import Modal from '../../components/Modal';
import {
  Target,
  PhoneCall,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  MessageSquare,
  Calendar,
  CalendarPlus,
  UserCheck,
  Wrench,
  Phone,
  MessageCircle,
  Mail,
  Send,
  Eye,
  Plus
} from 'lucide-react';
import { getTelLink, getWhatsAppLink, getMailLink } from '../../utils/commLinks';

const MyLeads = ({ initialTab: propInitialTab, pageTitle = 'My Assigned Clients' }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = propInitialTab || searchParams.get('tab') || 'ALL';

  // Tabs: ALL | PENDING | FOLLOW_UP | CLOSED
  const [activeTab, setActiveTab] = useState(initialTab);
  const [tabCounts, setTabCounts] = useState({ all: 0, pending: 0, followUp: 0, closed: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Follow-up modal state
  const [selectedLead, setSelectedLead] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [pipelineSettings, setPipelineSettings] = useState({
    leadStatuses: []
  });
  const [followUpForm, setFollowUpForm] = useState({
    status: '',
    followUpDate: '',
    message: ''
  });

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    setStatusFilter('');
    setSearchParams(newTab === 'ALL' ? {} : { tab: newTab });
  };

  const fetchMyLeads = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (activeTab && activeTab !== 'ALL') params.append('tab', activeTab);
      if (statusFilter) params.append('status', statusFilter);
      if (search.trim()) params.append('search', search.trim());

      const res = await api.get(`/user/leads?${params.toString()}`);
      setLeads(res.data?.data?.leads || []);
      if (res.data?.data?.counts) {
        setTabCounts(res.data.data.counts);
      }
      if (res.data?.data?.pipelineStatuses?.length) {
        setPipelineSettings((prev) => ({
          ...prev,
          leadStatuses: res.data.data.pipelineStatuses
        }));
      }
    } catch (err) {
      console.error('Failed to load my leads:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['ALL', 'PENDING', 'FOLLOW_UP', 'CLOSED'].includes(tabParam)) {
      setActiveTab(tabParam);
    } else if (!tabParam) {
      setActiveTab('ALL');
    }
  }, [searchParams]);

  useEffect(() => {
    fetchMyLeads();
  }, [activeTab, search, statusFilter]);

  useEffect(() => {
    const fetchPipelineSettings = async () => {
      try {
        const res = await api.get('/user/pipeline-settings');
        if (res.data?.data?.leadStatuses) {
          setPipelineSettings(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load dynamic pipeline settings:', err);
      }
    };
    fetchPipelineSettings();
  }, []);

  const openFollowUpModal = async (lead) => {
    setSelectedLead(lead);
    const defaultStatus = lead.status || pipelineSettings.leadStatuses[0]?.name || 'FOLLOW_UP';

    setFollowUpForm({
      status: defaultStatus,
      followUpDate: lead.followUpDate ? new Date(lead.followUpDate).toISOString().slice(0, 10) : '',
      message: ''
    });

    // Fetch freshest data including all employee activities & messages
    try {
      setLoadingDetail(true);
      const res = await api.get(`/user/leads/${lead._id}`);
      if (res.data?.data?.lead) {
        setSelectedLead(res.data.data.lead);
      }
    } catch (err) {
      console.error('Failed to load lead details:', err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleAddFollowUp = async (e) => {
    e.preventDefault();
    if (!followUpForm.message.trim()) {
      alert('Please enter follow-up message / discussion remarks');
      return;
    }
    try {
      setSubmitting(true);
      const res = await api.post(`/user/leads/${selectedLead._id}/follow-up`, {
        status: followUpForm.status,
        followUpDate: followUpForm.followUpDate || null,
        message: followUpForm.message,
        remark: followUpForm.message
      });

      // Update current selectedLead with the returned populated lead
      if (res.data?.data?.lead) {
        setSelectedLead(res.data.data.lead);
      }
      // Reset input message while preserving status
      setFollowUpForm((prev) => ({
        ...prev,
        status: res.data?.data?.lead?.status || prev.status,
        followUpDate: res.data?.data?.lead?.followUpDate ? new Date(res.data.data.lead.followUpDate).toISOString().slice(0, 10) : '',
        message: ''
      }));
      fetchMyLeads();
      alert('Follow-up message added successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving follow-up');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)' }}>
            {pageTitle}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Work through your lead queue: Pending, Follow Up, and Closed
          </p>
        </div>
      </div>

      {/* Dynamic Category Tabs: All | Pending | Follow Up | Closed */}
      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === 'ALL' ? 'active' : ''}`}
          onClick={() => handleTabChange('ALL')}
        >
          <Target size={16} />
          <span>All Assigned ({tabCounts.all || 0})</span>
        </button>

        <button
          className={`tab-btn ${activeTab === 'PENDING' ? 'active' : ''}`}
          onClick={() => handleTabChange('PENDING')}
        >
          <Clock size={16} />
          <span>Pending ({tabCounts.pending || 0})</span>
        </button>

        <button
          className={`tab-btn ${activeTab === 'FOLLOW_UP' ? 'active' : ''}`}
          onClick={() => handleTabChange('FOLLOW_UP')}
        >
          <PhoneCall size={16} />
          <span>In Follow-Up ({tabCounts.followUp || 0})</span>
        </button>

        <button
          className={`tab-btn ${activeTab === 'CLOSED_WON' ? 'active' : ''}`}
          onClick={() => handleTabChange('CLOSED_WON')}
        >
          <CheckCircle2 size={16} />
          <span>Won</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'CLOSED_LOST' ? 'active' : ''}`}
          onClick={() => handleTabChange('CLOSED_LOST')}
        >
          <span>Closed / Lost</span>
        </button>
      </div>

      {/* Search & Dynamic Status Filter Bar */}
      <div className="card" style={{ padding: '0.875rem 1.25rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
            <input
              type="text"
              className="form-input"
              placeholder="Search by client name, mobile, service..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: 1, minWidth: '180px' }}
            />

            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ flex: 1, minWidth: '160px' }}
            >
              <option value="">All Pipeline Stages</option>
              {pipelineSettings.leadStatuses.map((st) => (
                <option key={st.name} value={st.name}>
                  {st.label || st.name}
                </option>
              ))}
            </select>

            {(search || statusFilter || activeTab !== 'ALL') && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('');
                  handleTabChange('ALL');
                }}
                style={{ fontSize: '0.8125rem' }}
              >
                Reset Filters
              </button>
            )}
          </div>

          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: '600' }}>
            Showing {leads.length} of {tabCounts.all || 0} assigned leads
          </div>
        </div>
      </div>

      {/* Desktop Leads Table View (Screen > 768px) */}
      <div className="card desktop-table-view">
        <div className="table-container">
          <table className="table-leads">
            <thead>
              <tr>
                <th>Client Name</th>
                <th>Mobile Number</th>
                <th>Email</th>
                <th>Service Required</th>
                <th>Status</th>
                <th>Next Follow-Up</th>
                <th>Latest Remarks</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span style={{ fontWeight: '700', color: 'var(--text-main)' }}>{l.name}</span>
                      <button
                        type="button"
                        onClick={() => openFollowUpModal(l)}
                        title="View Follow-Up & Lead Details"
                        style={{
                          background: '#f1f5f9',
                          border: '1px solid #e2e8f0',
                          borderRadius: '6px',
                          padding: '0.2rem 0.35rem',
                          cursor: 'pointer',
                          color: 'var(--primary)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Eye size={13} />
                      </button>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <span style={{ fontWeight: '700', color: 'var(--text-main)', fontSize: '0.875rem' }}>
                        {l.mobile || l.phone}
                      </span>
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                        <a
                          href={getTelLink(l.mobile || l.phone)}
                          className="action-btn-call"
                          title="Direct Phone Call"
                          style={{ padding: '0.28rem 0.45rem' }}
                        >
                          <Phone size={13} />
                        </a>
                        <a
                          href={getWhatsAppLink(l.mobile || l.phone, l.name, l.serviceRequired)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="action-btn-whatsapp"
                          title="Open WhatsApp Chat"
                          style={{ padding: '0.28rem 0.45rem' }}
                        >
                          <MessageCircle size={13} />
                        </a>
                        <button
                          type="button"
                          onClick={() => openFollowUpModal(l)}
                          title="Add Follow-Up"
                          style={{
                            background: '#eef2ff',
                            border: '1px solid #c7d2fe',
                            borderRadius: '6px',
                            padding: '0.28rem 0.45rem',
                            cursor: 'pointer',
                            color: 'var(--primary)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  </td>
                  <td>
                    {l.email ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{l.email}</span>
                        <div>
                          <a
                            href={getMailLink(l.email, l.name, l.serviceRequired)}
                            className="action-btn-mail"
                            title="Send Direct Email"
                            style={{ padding: '0.28rem 0.45rem' }}
                          >
                            <Mail size={13} />
                          </a>
                        </div>
                      </div>
                    ) : (
                      <span style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>-</span>
                    )}
                  </td>
                  <td>
                    <span className="badge badge-info" style={{ fontWeight: '700' }}>
                      <Wrench size={12} /> {l.serviceRequired || 'General Service'}
                    </span>
                  </td>
                  <td>
                    {(() => {
                      const stObj = pipelineSettings.leadStatuses.find((s) => s.name === l.status);
                      const customColor = stObj?.color;
                      if (customColor) {
                        return (
                          <span
                            className="badge"
                            style={{
                              backgroundColor: `${customColor}15`,
                              color: customColor,
                              border: `1px solid ${customColor}30`,
                              fontWeight: '700'
                            }}
                          >
                            {stObj.label || l.status}
                          </span>
                        );
                      }
                      return (
                        <span className={`badge ${
                          l.status === 'CLOSED_WON' ? 'badge-success' :
                          l.status === 'FOLLOW_UP' ? 'badge-info' :
                          l.status === 'CLOSED_LOST' ? 'badge-danger' : 'badge-warning'
                        }`}>
                          {stObj?.label || l.status}
                        </span>
                      );
                    })()}
                  </td>
                  <td style={{ fontSize: '0.8125rem' }}>
                    {l.followUpDate ? (
                      <span style={{ fontWeight: '600' }}>
                        {new Date(l.followUpDate).toLocaleDateString()}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>Not scheduled</span>
                    )}
                  </td>
                  <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: '250px' }}>
                    {l.notes ? l.notes.split('\n').pop() : 'No remarks yet'}
                  </td>
                  <td>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => openFollowUpModal(l)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        padding: '0.4rem 0.75rem',
                        fontWeight: '700',
                        whiteSpace: 'nowrap'
                      }}
                      title="Add Follow-up & View History"
                    >
                      <CalendarPlus size={14} />
                      <span>Add Follow-up</span>
                    </button>
                  </td>
                </tr>
              ))}
              {leads.length === 0 && !loading && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                    {search || statusFilter ? (
                      <div>
                        <div>No client leads match your search / filter criteria.</div>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setSearch('');
                            setStatusFilter('');
                            handleTabChange('ALL');
                          }}
                          style={{ marginTop: '0.75rem' }}
                        >
                          Clear Filters
                        </button>
                      </div>
                    ) : (
                      <div>No client leads found in {activeTab === 'ALL' ? 'your assigned portfolio' : `"${activeTab}" stage`}.</div>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile-First Leads Card View (Screens <= 768px) */}
      <div className="mobile-cards-view">
        {leads.map((l) => {
          const stObj = pipelineSettings.leadStatuses.find((s) => s.name === l.status);
          const customColor = stObj?.color || (l.status === 'CLOSED_WON' ? '#10b981' : l.status === 'FOLLOW_UP' ? '#0284c7' : l.status === 'CLOSED_LOST' ? '#ef4444' : '#f59e0b');

          return (
            <div
              key={l._id}
              className="mobile-lead-card"
              style={{ borderLeft: `5px solid ${customColor}` }}
            >
              {/* Card Header: Client Name, Service & Status Badge */}
              <div className="mobile-lead-card-header">
                <div>
                  <div className="mobile-lead-card-title">{l.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Wrench size={11} color="var(--primary)" />
                    <span>{l.serviceRequired || 'General Service'}</span>
                  </div>
                </div>

                <span
                  className="badge"
                  style={{
                    backgroundColor: `${customColor}15`,
                    color: customColor,
                    border: `1px solid ${customColor}30`,
                    fontWeight: '800',
                    fontSize: '0.6875rem'
                  }}
                >
                  {stObj?.label || l.status}
                </span>
              </div>

              {/* Touch-Friendly Communication Bar */}
              <div className="mobile-lead-contact-row">
                <div style={{ fontWeight: '800', fontSize: '0.9375rem', color: 'var(--text-main)' }}>
                  📱 {l.mobile || l.phone}
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <a
                    href={getTelLink(l.mobile || l.phone)}
                    className="action-btn-call"
                    title="Direct Call"
                    style={{ padding: '0.4rem 0.75rem', fontSize: '0.8125rem' }}
                  >
                    <Phone size={13} />
                    <span>Call</span>
                  </a>
                  <a
                    href={getWhatsAppLink(l.mobile || l.phone, l.name, l.serviceRequired)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="action-btn-whatsapp"
                    title="WhatsApp"
                    style={{ padding: '0.4rem 0.75rem', fontSize: '0.8125rem' }}
                  >
                    <MessageCircle size={13} />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Follow-Up Details & Email */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>
                  <Calendar size={12} style={{ display: 'inline', marginRight: '3px' }} />
                  Next: <strong style={{ color: l.followUpDate ? 'var(--text-main)' : 'var(--text-muted)' }}>{l.followUpDate ? new Date(l.followUpDate).toLocaleDateString() : 'Not scheduled'}</strong>
                </span>
                {l.email && (
                  <a
                    href={getMailLink(l.email, l.name, l.serviceRequired)}
                    className="action-btn-mail"
                    style={{ fontSize: '0.6875rem', padding: '0.2rem 0.5rem' }}
                  >
                    <Mail size={11} />
                    <span>Email</span>
                  </a>
                )}
              </div>

              {/* Latest Notes Snippet */}
              {l.notes && (
                <div style={{
                  fontSize: '0.75rem',
                  background: '#f8fafc',
                  padding: '0.5rem 0.65rem',
                  borderRadius: '6px',
                  color: 'var(--text-main)',
                  lineHeight: 1.4,
                  border: '1px solid #f1f5f9'
                }}>
                  💬 {l.notes.split('\n').pop()}
                </div>
              )}

              {/* Large Full-Width Action Button */}
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openFollowUpModal(l)}
                style={{
                  width: '100%',
                  marginTop: '0.25rem',
                  padding: '0.65rem',
                  fontWeight: '700',
                  fontSize: '0.8125rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.4rem'
                }}
              >
                <CalendarPlus size={16} />
                <span>Add Follow-up / Update Status</span>
              </button>
            </div>
          );
        })}

        {leads.length === 0 && !loading && (
          <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <div>No client leads found.</div>
          </div>
        )}
      </div>

      {/* Follow-Up & Messages History Modal */}
      <Modal
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        title={`Follow-up & Discussion: ${selectedLead?.name}`}
        maxWidth="720px"
      >
        {selectedLead && (
          <div>
            {/* Top Client Information Bar */}
            <div style={{
              background: '#f8fafc',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '1rem',
              marginBottom: '1.25rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div>
                  <h4 style={{ fontSize: '1.125rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>
                    {selectedLead.name}
                  </h4>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Service Required: <strong style={{ color: 'var(--primary)' }}>{selectedLead.serviceRequired}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span className={`badge ${
                    selectedLead.status === 'CLOSED_WON' ? 'badge-success' :
                    selectedLead.status === 'FOLLOW_UP' ? 'badge-info' :
                    selectedLead.status === 'CLOSED_LOST' ? 'badge-danger' : 'badge-warning'
                  }`} style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', fontWeight: '700' }}>
                    Status: {selectedLead.status}
                  </span>
                  {selectedLead.followUpDate && (
                    <span className="badge badge-warning" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', fontWeight: '600' }}>
                      <Calendar size={12} /> Next: {new Date(selectedLead.followUpDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              {/* Quick Communication Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px dashed var(--border)' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: '600', marginRight: '0.25rem' }}>
                  Quick Contact:
                </span>
                <a
                  href={getTelLink(selectedLead.mobile || selectedLead.phone)}
                  className="action-btn-call"
                  title="Call Phone"
                >
                  <Phone size={12} />
                  <span>Call {selectedLead.mobile || selectedLead.phone}</span>
                </a>
                <a
                  href={getWhatsAppLink(selectedLead.mobile || selectedLead.phone, selectedLead.name, selectedLead.serviceRequired)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="action-btn-whatsapp"
                  title="Open WhatsApp"
                >
                  <MessageCircle size={12} />
                  <span>WhatsApp Message</span>
                </a>
                {selectedLead.email && (
                  <a
                    href={getMailLink(selectedLead.email, selectedLead.name, selectedLead.serviceRequired)}
                    className="action-btn-mail"
                    title="Send Email"
                  >
                    <Mail size={12} />
                    <span>Send Mail</span>
                  </a>
                )}
              </div>
            </div>

            {/* Section 1: Add New Follow-Up Message */}
            <div style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '1.25rem',
              marginBottom: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <CalendarPlus size={18} color="var(--primary)" />
                <h4 style={{ fontSize: '0.9375rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
                  Add New Follow-Up & Discussion Remark
                </h4>
              </div>

              <form onSubmit={handleAddFollowUp}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Update Stage / Status *</label>
                    <select
                      className="form-select"
                      value={followUpForm.status}
                      onChange={(e) => setFollowUpForm({ ...followUpForm, status: e.target.value })}
                      required
                    >
                      {(pipelineSettings.leadStatuses.length > 0 ? pipelineSettings.leadStatuses : [
                        { name: 'PENDING', label: 'PENDING (New / Awaiting Contact)' },
                        { name: 'FOLLOW_UP', label: 'FOLLOW_UP (Discussion in Progress)' },
                        { name: 'CLOSED_WON', label: 'CLOSED_WON (Deal Converted / Won)' },
                        { name: 'CLOSED_LOST', label: 'CLOSED_LOST (Deal Lost / Not Interested)' }
                      ]).map((st) => (
                        <option key={st.name} value={st.name}>
                          {st.label || st.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Next Follow-Up Date</label>
                    <input
                      type="date"
                      className="form-input"
                      min={new Date().toISOString().split('T')[0]}
                      value={followUpForm.followUpDate}
                      onChange={(e) => setFollowUpForm({ ...followUpForm, followUpDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Follow-Up Message / Discussion Summary *</label>
                  <textarea
                    className="form-textarea"
                    required
                    rows={3}
                    placeholder="Enter discussion notes, client requirements, pricing quotes discussed, or reasons for follow-up..."
                    value={followUpForm.message}
                    onChange={(e) => setFollowUpForm({ ...followUpForm, message: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: '700' }}
                  >
                    <CalendarPlus size={16} />
                    <span>{submitting ? 'Saving Follow-up...' : 'Save Follow-Up'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Section 2: All Previous Follow-Up Messages & Employee History */}
            <div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.875rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MessageSquare size={18} color="var(--primary)" />
                  <h4 style={{ fontSize: '0.9375rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
                    Follow-Up History & Notes
                  </h4>
                  <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
                    {(selectedLead.activities || []).filter(a => !['Lead Created', 'Excel Imported', 'Assigned', 'Reassigned', 'Unassigned', 'Lead Updated'].includes(a.action)).length} Records
                  </span>
                </div>
                {loadingDetail && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Refreshing history...</span>
                )}
              </div>

              {/* Messages Timeline */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                maxHeight: '280px',
                overflowY: 'auto',
                paddingRight: '0.25rem'
              }}>
                {(selectedLead.activities || []).filter(a => !['Lead Created', 'Excel Imported', 'Assigned', 'Reassigned', 'Unassigned', 'Lead Updated'].includes(a.action)).length > 0 ? (
                  (selectedLead.activities || []).filter(a => !['Lead Created', 'Excel Imported', 'Assigned', 'Reassigned', 'Unassigned', 'Lead Updated'].includes(a.action)).map((act, index) => {
                    const empName = act.performedByName || act.performedBy?.name || 'System / Employee';
                    const empRole = act.performedByRole || act.performedBy?.designation || (act.performedBy?.role === 'CRM_ADMIN' ? 'CRM Admin' : 'Sales Representative');
                    const messageText = act.message || act.details;

                    return (
                      <div
                        key={act._id || index}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderLeft: '4px solid var(--primary)',
                          borderRadius: '8px',
                          padding: '0.875rem 1rem',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
                        }}
                      >
                        {/* Top row: Employee Name & Time */}
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '0.5rem',
                          marginBottom: '0.375rem'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <div style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              background: 'var(--primary-light)',
                              color: 'var(--primary)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.75rem',
                              fontWeight: '700'
                            }}>
                              {empName.charAt(0).toUpperCase()}
                            </div>
                            <strong style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>
                              {empName}
                            </strong>
                            <span className="badge badge-slate" style={{ fontSize: '0.6875rem', padding: '0.15rem 0.4rem' }}>
                              {empRole}
                            </span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            <Clock size={12} />
                            <span>{new Date(act.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                          </div>
                        </div>

                        {/* Follow-up Message Body */}
                        {messageText && (
                          <div style={{
                            background: '#f8fafc',
                            borderRadius: '6px',
                            padding: '0.625rem 0.75rem',
                            fontSize: '0.8125rem',
                            color: 'var(--text-main)',
                            lineHeight: 1.5,
                            marginTop: '0.35rem',
                            whiteSpace: 'pre-wrap'
                          }}>
                            {messageText}
                          </div>
                        )}

                        {/* Metadata Tags */}
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                          {act.callOutcome && (
                            <span className="badge badge-info" style={{ fontSize: '0.6875rem', padding: '0.15rem 0.45rem' }}>
                              📞 {act.callOutcome}
                            </span>
                          )}
                          {act.followUpDate && (
                            <span className="badge badge-warning" style={{ fontSize: '0.6875rem', padding: '0.15rem 0.45rem' }}>
                              <Calendar size={10} /> Next: {new Date(act.followUpDate).toLocaleDateString()}
                            </span>
                          )}
                          {act.action && (
                            <span className="badge badge-primary" style={{ fontSize: '0.6875rem', padding: '0.15rem 0.45rem' }}>
                              {act.action}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div style={{
                    padding: '2rem',
                    textAlign: 'center',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    border: '1px dashed #cbd5e1',
                    color: 'var(--text-muted)',
                    fontSize: '0.8125rem'
                  }}>
                    <MessageSquare size={28} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
                    <div>Abhi tak is lead par koi follow-up message record nahi hua hai.</div>
                    <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>Upar diye gaye form se naya follow-up message add karein.</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyLeads;
