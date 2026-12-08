import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Phone, MessageCircle } from 'lucide-react';
import { getTelLink, getWhatsAppLink } from '../../utils/commLinks';

const FollowUpCalendar = ({ leadsProp = null, embedded = false, isAdmin = false }) => {
  const [leads, setLeads] = useState(leadsProp || []);
  const [loading, setLoading] = useState(!leadsProp);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    if (leadsProp) {
      setLeads(leadsProp);
      setLoading(false);
      return;
    }
    const fetchLeads = async () => {
      try {
        setLoading(true);
        const endpoint = isAdmin ? '/admin/leads?limit=500' : '/user/leads?tab=ALL';
        const res = await api.get(endpoint);
        setLeads(res.data?.data?.leads || []);
      } catch (err) {
        console.error('Failed to load calendar reminders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeads();
  }, [leadsProp, isAdmin]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const toLocalDateKey = (dateInput) => {
    const d = new Date(dateInput);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  // Group leads by local YYYY-MM-DD: followUpDate, wonDate (updatedAt), lostDate (updatedAt)
  const remindersByDate = {};
  const wonByDate = {};
  const lostByDate = {};

  for (const l of leads) {
    if (l.followUpDate) {
      const key = toLocalDateKey(l.followUpDate);
      if (!remindersByDate[key]) remindersByDate[key] = [];
      remindersByDate[key].push(l);
    }
    if (l.status === 'CLOSED_WON' && l.updatedAt) {
      const key = toLocalDateKey(l.updatedAt);
      if (!wonByDate[key]) wonByDate[key] = [];
      wonByDate[key].push(l);
    }
    if (l.status === 'CLOSED_LOST' && l.updatedAt) {
      const key = toLocalDateKey(l.updatedAt);
      if (!lostByDate[key]) lostByDate[key] = [];
      lostByDate[key].push(l);
    }
  }

  const selectedReminders = remindersByDate[selectedDateStr] || [];
  const selectedWon = wonByDate[selectedDateStr] || [];
  const selectedLost = lostByDate[selectedDateStr] || [];
  const todayStr = toLocalDateKey(new Date());

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CalendarIcon size={24} color="var(--primary)" />
            <span>Follow-Up Reminders Calendar</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Click any date to view your scheduled follow-ups &amp; callbacks
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
          >
            <ChevronLeft size={16} />
          </button>
          <strong style={{ minWidth: '140px', textAlign: 'center', fontSize: '0.95rem' }}>{monthName}</strong>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading calendar...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '1.25rem' }}>
          {/* Calendar Grid */}
          <div className="card" style={{ padding: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.25rem', textAlign: 'center', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)' }}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d}>{d}</div>)}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.35rem' }}>
              {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const dayReminders = remindersByDate[dateStr] || [];
                const dayWon = wonByDate[dateStr] || [];
                const dayLost = lostByDate[dateStr] || [];
                const isSelected = selectedDateStr === dateStr;
                const isToday = todayStr === dateStr;

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDateStr(dateStr)}
                    style={{
                      minHeight: '54px',
                      padding: '0.35rem',
                      borderRadius: '8px',
                      border: isSelected ? '2px solid var(--primary)' : isToday ? '1px solid #10b981' : '1px solid #e2e8f0',
                      background: isSelected ? '#eff6ff' : '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <span style={{ fontSize: '0.8125rem', fontWeight: isToday || isSelected ? '800' : '600', color: isSelected ? 'var(--primary)' : 'var(--text-main)' }}>
                      {day}
                    </span>
                    <div style={{ display: 'flex', gap: '0.2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                      {dayReminders.length > 0 && (
                        <span title="Follow-ups" style={{ fontSize: '0.6rem', fontWeight: '800', background: '#2563eb', color: '#fff', padding: '0.08rem 0.3rem', borderRadius: '999px' }}>
                          {dayReminders.length}
                        </span>
                      )}
                      {dayWon.length > 0 && (
                        <span title="Won" style={{ fontSize: '0.6rem', fontWeight: '800', background: '#10b981', color: '#fff', padding: '0.08rem 0.3rem', borderRadius: '999px' }}>
                          +{dayWon.length}
                        </span>
                      )}
                      {dayLost.length > 0 && (
                        <span title="Negative / Lost" style={{ fontSize: '0.6rem', fontWeight: '800', background: '#ef4444', color: '#fff', padding: '0.08rem 0.3rem', borderRadius: '999px' }}>
                          -{dayLost.length}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Reminders + Won/Lost Summary */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '800', marginBottom: '0.75rem' }}>
              {new Date(selectedDateStr).toLocaleDateString()} Summary
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <span className="badge badge-info">Follow-ups: {selectedReminders.length}</span>
              <span className="badge badge-success">Won: {selectedWon.length}</span>
              <span className="badge badge-danger">Negative/Lost: {selectedLost.length}</span>
            </div>
            {selectedReminders.length === 0 && selectedWon.length === 0 && selectedLost.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                No follow-ups or closed leads for this date.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {selectedWon.map((l) => (
                  <div key={`won-${l._id}`} style={{ padding: '0.85rem', border: '1px solid #bbf7d0', borderLeft: '4px solid #10b981', borderRadius: '8px', background: '#f0fdf4' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <strong>{l.name}</strong>
                      <span className="badge badge-success" style={{ fontSize: '0.6875rem' }}>CLOSED WON</span>
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      {l.mobile || l.phone} • {l.serviceRequired || 'General'} {l.revenueReceived ? `• ₹${Number(l.revenueReceived).toLocaleString('en-IN')}` : ''}
                    </div>
                  </div>
                ))}
                {selectedLost.map((l) => (
                  <div key={`lost-${l._id}`} style={{ padding: '0.85rem', border: '1px solid #fecaca', borderLeft: '4px solid #ef4444', borderRadius: '8px', background: '#fef2f2' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <strong>{l.name}</strong>
                      <span className="badge badge-danger" style={{ fontSize: '0.6875rem' }}>NEGATIVE / LOST</span>
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      {l.mobile || l.phone} • {l.serviceRequired || 'General'}
                    </div>
                  </div>
                ))}
                {selectedReminders.map((l) => (
                  <div key={l._id} style={{ padding: '0.85rem', border: '1px solid #e2e8f0', borderLeft: '4px solid var(--primary)', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <strong>{l.name}</strong>
                      <span className="badge badge-info" style={{ fontSize: '0.6875rem' }}>{l.status}</span>
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                      {l.mobile || l.phone} • {l.serviceRequired || 'General'}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <a href={getTelLink(l.mobile || l.phone)} className="action-btn-call" style={{ padding: '0.3rem 0.55rem' }} title="Call">
                        <Phone size={13} />
                      </a>
                      <a
                        href={getWhatsAppLink(l.mobile || l.phone, l.name, l.serviceRequired)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="action-btn-whatsapp"
                        style={{ padding: '0.3rem 0.55rem' }}
                        title="WhatsApp"
                      >
                        <MessageCircle size={13} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FollowUpCalendar;
