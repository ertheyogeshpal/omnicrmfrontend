import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import StatCard from '../../components/StatCard';
import { Target, Clock, CheckCircle2, PhoneCall, Calendar, ArrowRight, Phone, MessageCircle, AlertCircle, PieChart, Award, TrendingUp, BellRing } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getTelLink, getWhatsAppLink } from '../../utils/commLinks';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';

const UserDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifPerm, setNotifPerm] = useState(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  const triggerPushSummary = (dashData) => {
    if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') return;
    if (sessionStorage.getItem('digicrm_push_sent')) return;

    const todayCount = dashData?.todayFollowUps?.length || 0;
    const overdueCount = dashData?.overdueFollowUps?.length || 0;
    const newCount = dashData?.recentPendingLeads?.length || 0;

    if (todayCount > 0 || overdueCount > 0 || newCount > 0) {
      new Notification('DigiCRM — Daily Reminders', {
        body: `Follow-ups due: ${todayCount + overdueCount} | Newly Assigned Leads: ${newCount}`
      });
      sessionStorage.setItem('digicrm_push_sent', '1');
    }
  };

  const handleEnablePush = async () => {
    if (!('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === 'granted' && data) {
      sessionStorage.removeItem('digicrm_push_sent');
      triggerPushSummary(data);
    }
  };

  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        const res = await api.get('/user/dashboard');
        setData(res.data.data);
        triggerPushSummary(res.data.data);
      } catch (err) {
        console.error('Failed to load user stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchUserStats();
  }, []);

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading your agent workspace...</div>;
  }

  const { stats = {}, todayFollowUps = [], overdueFollowUps = [], recentPendingLeads = [] } = data || {};

  // Highchart: Telecaller Personal Pipeline Distribution (Donut Chart)
  const userDonutData = [
    { name: 'Pending Initial Outreach', y: stats.pendingCount || 0, color: '#f59e0b' },
    { name: 'Active In Follow-Up', y: stats.followUpCount || 0, color: '#0284c7' },
    { name: 'Closed Won (Converted)', y: stats.closedWonCount || 0, color: '#10b981' },
    { name: 'Closed Lost', y: stats.closedLostCount || 0, color: '#ef4444' }
  ].filter(d => d.y > 0);

  const personalChartOptions = {
    chart: {
      type: 'pie',
      backgroundColor: 'transparent',
      height: 240,
      style: { fontFamily: 'inherit' }
    },
    title: { text: null },
    credits: { enabled: false },
    tooltip: {
      pointFormat: '<b>{point.y} Leads</b> ({point.percentage:.1f}%)'
    },
    plotOptions: {
      pie: {
        innerSize: '65%',
        allowPointSelect: true,
        cursor: 'pointer',
        dataLabels: { enabled: false },
        showInLegend: true
      }
    },
    legend: {
      align: 'right',
      verticalAlign: 'middle',
      layout: 'vertical',
      itemStyle: { fontSize: '12px', color: '#334155' }
    },
    series: [
      {
        name: 'My Leads',
        colorByPoint: true,
        data: userDonutData.length > 0 ? userDonutData : [{ name: 'No Assigned Leads', y: 1, color: '#e2e8f0' }]
      }
    ]
  };

  const target = stats.target || 20;
  const won = stats.closedWonCount || 0;
  const progressPercent = stats.progressPercent !== undefined ? stats.progressPercent : Math.min(100, Math.round((won / target) * 100));
  const conversionRate = stats.totalAssigned > 0 ? Math.round((won / stats.totalAssigned) * 100) : 0;

  return (
    <div>
      {/* In-App Notifications & Push Reminder Banner */}
      {(todayFollowUps.length > 0 || overdueFollowUps.length > 0 || recentPendingLeads.length > 0 || notifPerm === 'default') && (
        <div className="card" style={{
          padding: '1rem 1.25rem',
          marginBottom: '1.25rem',
          background: 'linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%)',
          border: '1px solid #bfdbfe',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <BellRing size={20} color="#2563eb" style={{ flexShrink: 0 }} />
            <div style={{ fontSize: '0.875rem', color: '#1e3a8a' }}>
              <strong>Reminders:</strong> {todayFollowUps.length + overdueFollowUps.length} Follow-up(s) due • <strong>{recentPendingLeads.length}</strong> New Assigned Lead(s)
            </div>
          </div>
          {notifPerm === 'default' && (
            <button type="button" className="btn btn-primary btn-sm" onClick={handleEnablePush}>
              Enable Push Notifications
            </button>
          )}
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)' }}>
            My Daily Pipeline
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Assigned calls, follow-ups scheduled for today, and conversion tracker
          </p>
        </div>
        <Link to="/user/leads" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <span>View All Assigned Leads</span>
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* Metrics Row (2x2 on Mobile, 4 in row on Desktop) */}
      <div className="stat-cards-grid">
        <Link to="/user/leads?tab=ALL" style={{ textDecoration: 'none', color: 'inherit' }}>
          <StatCard
            title="Total Assigned"
            value={stats.totalAssigned || 0}
            icon={<Target size={22} />}
            subtitle="My Portfolio →"
            color="primary"
          />
        </Link>
        <Link to="/user/leads?tab=PENDING" style={{ textDecoration: 'none', color: 'inherit' }}>
          <StatCard
            title="Pending Outreach"
            value={stats.pendingCount || 0}
            icon={<Clock size={22} />}
            subtitle="Needs Contact →"
            color="warning"
          />
        </Link>
        <Link to="/user/leads?tab=FOLLOW_UP" style={{ textDecoration: 'none', color: 'inherit' }}>
          <StatCard
            title="In Follow-Up"
            value={stats.followUpCount || 0}
            icon={<PhoneCall size={22} />}
            subtitle="Discussions →"
            color="info"
          />
        </Link>
        <Link to="/user/leads?tab=CLOSED" style={{ textDecoration: 'none', color: 'inherit' }}>
          <StatCard
            title="Closed Won"
            value={stats.closedWonCount || 0}
            icon={<CheckCircle2 size={22} />}
            subtitle="Converted! →"
            color="success"
          />
        </Link>
      </div>

      {/* Highcharts Pipeline & Target Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem', marginBottom: '1.75rem' }}>
        {/* Personal Pipeline Distribution Highchart */}
        <div className="card" style={{ padding: '1.25rem 1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PieChart size={18} color="var(--primary)" />
              <h3 style={{ fontSize: '1rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
                My Pipeline Distribution
              </h3>
            </div>
            <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
              {stats.totalAssigned || 0} Leads
            </span>
          </div>
          <HighchartsReact highcharts={Highcharts} options={personalChartOptions} />
        </div>

        {/* Monthly Target & Goal Tracker Card */}
        <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Award size={20} color="#f59e0b" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
                  Monthly Conversion Target
                </h3>
              </div>
              <span className="badge badge-success" style={{ fontWeight: '800' }}>
                {conversionRate}% Conversion Rate
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '2.25rem', fontWeight: '900', color: progressPercent >= 100 ? '#10b981' : 'var(--primary)', lineHeight: 1 }}>
                {won}
              </span>
              <span style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-muted)' }}>
                / {target} Target Deals Won
              </span>
            </div>

            {/* Target Progress Bar */}
            <div style={{ height: '10px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden', margin: '0.75rem 0' }}>
              <div style={{
                height: '100%',
                width: `${progressPercent}%`,
                background: progressPercent >= 100 ? '#10b981' : 'var(--primary)',
                borderRadius: '999px',
                transition: 'width 0.4s ease'
              }} />
            </div>

            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
              <span>Progress: <strong>{progressPercent}%</strong> achieved</span>
              <span>
                {target - won > 0 ? (
                  <strong style={{ color: '#d97706' }}>{target - won} deals to hit target</strong>
                ) : (
                  <strong style={{ color: '#10b981' }}>🎉 Target Achieved!</strong>
                )}
              </span>
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '1rem', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={16} color="var(--primary)" />
            <span style={{ color: 'var(--text-main)' }}>
              Maintain high follow-up frequency today to convert active discussions into won deals!
            </span>
          </div>
        </div>
      </div>

      {/* Section 1: Newly Assigned Leads Awaiting Initial Contact */}
      {recentPendingLeads.length > 0 && (
        <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={20} color="#f59e0b" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: '800', margin: 0 }}>
                Newly Assigned Inquiries ({recentPendingLeads.length})
              </h3>
              <span className="badge badge-warning" style={{ fontSize: '0.72rem' }}>Awaiting Contact</span>
            </div>
            <Link to="/user/leads?tab=PENDING" className="btn btn-secondary btn-sm" style={{ fontSize: '0.8125rem' }}>
              View All Pending →
            </Link>
          </div>

          {/* Desktop Table */}
          <div className="desktop-table-view">
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Client Name</th>
                    <th>Contact Number</th>
                    <th>Service Required</th>
                    <th>Status</th>
                    <th>Quick Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPendingLeads.map((l) => (
                    <tr key={l._id}>
                      <td>
                        <div style={{ fontWeight: '700', color: 'var(--text-main)' }}>{l.name}</div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span style={{ fontWeight: '700', fontSize: '0.875rem' }}>{l.mobile || l.phone}</span>
                          <a
                            href={getTelLink(l.mobile || l.phone)}
                            className="action-btn-call"
                            title="Call Client"
                          >
                            <Phone size={11} />
                          </a>
                          <a
                            href={getWhatsAppLink(l.mobile || l.phone, l.name, l.serviceRequired)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="action-btn-whatsapp"
                            title="WhatsApp Chat"
                          >
                            <MessageCircle size={11} />
                          </a>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-info" style={{ fontWeight: '600' }}>
                          {l.serviceRequired || 'General Service'}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-warning">
                          {l.status}
                        </span>
                      </td>
                      <td>
                        <Link to="/user/leads?tab=PENDING" className="btn btn-primary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                          <PhoneCall size={12} />
                          <span>Log Call</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="mobile-cards-view">
            {recentPendingLeads.map((l) => (
              <div key={l._id} className="mobile-lead-card" style={{ borderLeft: '4px solid #f59e0b' }}>
                <div className="mobile-lead-card-header">
                  <div>
                    <div className="mobile-lead-card-title">{l.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {l.serviceRequired || 'General Service'}
                    </div>
                  </div>
                  <span className="badge badge-warning" style={{ fontSize: '0.6875rem', fontWeight: '800' }}>
                    {l.status}
                  </span>
                </div>

                <div className="mobile-lead-contact-row">
                  <span style={{ fontWeight: '800', fontSize: '0.9375rem' }}>📱 {l.mobile || l.phone}</span>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <a href={getTelLink(l.mobile || l.phone)} className="action-btn-call" style={{ padding: '0.35rem 0.65rem' }}>
                      <Phone size={12} /> Call
                    </a>
                    <a href={getWhatsAppLink(l.mobile || l.phone, l.name, l.serviceRequired)} target="_blank" rel="noopener noreferrer" className="action-btn-whatsapp" style={{ padding: '0.35rem 0.65rem' }}>
                      <MessageCircle size={12} /> WhatsApp
                    </a>
                  </div>
                </div>

                <Link
                  to="/user/leads?tab=PENDING"
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.4rem', fontWeight: '700' }}
                >
                  <PhoneCall size={14} />
                  <span>Start Call & Log Status</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 2: Follow-up Tasks Today */}
      <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Calendar size={20} color="var(--primary)" />
          <h3 style={{ fontSize: '1.05rem', fontWeight: '800', margin: 0 }}>
            Follow-Ups Due Today ({todayFollowUps.length})
          </h3>
        </div>

        {/* Desktop Table */}
        <div className="desktop-table-view">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Client Name</th>
                  <th>Service Required</th>
                  <th>Scheduled Date</th>
                  <th>Latest Notes</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {todayFollowUps.map((l) => (
                  <tr key={l._id}>
                    <td>
                      <div style={{ fontWeight: '700' }}>{l.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{l.mobile || l.phone}</div>
                    </td>
                    <td>
                      <span className="badge badge-info" style={{ fontWeight: '600' }}>
                        {l.serviceRequired || 'General Service'}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-warning">
                        <Clock size={12} /> Today ({new Date(l.followUpDate).toLocaleDateString()})
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', maxWidth: '280px' }}>
                      {l.notes || 'No notes'}
                    </td>
                    <td>
                      <Link to="/user/leads?tab=FOLLOW_UP" className="btn btn-primary btn-sm">
                        <PhoneCall size={12} />
                        <span>Take Action</span>
                      </Link>
                    </td>
                  </tr>
                ))}
                {todayFollowUps.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                      No follow-ups due today. Check your Pending leads!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="mobile-cards-view">
          {todayFollowUps.map((l) => (
            <div key={l._id} className="mobile-lead-card" style={{ borderLeft: '4px solid var(--primary)' }}>
              <div className="mobile-lead-card-header">
                <div>
                  <div className="mobile-lead-card-title">{l.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {l.serviceRequired || 'General Service'}
                  </div>
                </div>
                <span className="badge badge-warning" style={{ fontSize: '0.6875rem', fontWeight: '800' }}>
                  <Clock size={10} /> Today
                </span>
              </div>

              <div className="mobile-lead-contact-row">
                <span style={{ fontWeight: '800', fontSize: '0.9375rem' }}>📱 {l.mobile || l.phone}</span>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <a href={getTelLink(l.mobile || l.phone)} className="action-btn-call" style={{ padding: '0.35rem 0.65rem' }}>
                    <Phone size={12} /> Call
                  </a>
                  <a href={getWhatsAppLink(l.mobile || l.phone, l.name, l.serviceRequired)} target="_blank" rel="noopener noreferrer" className="action-btn-whatsapp" style={{ padding: '0.35rem 0.65rem' }}>
                    <MessageCircle size={12} /> WhatsApp
                  </a>
                </div>
              </div>

              {l.notes && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: '#f8fafc', padding: '0.4rem 0.6rem', borderRadius: '6px' }}>
                  💬 {l.notes.split('\n').pop()}
                </div>
              )}

              <Link
                to="/user/leads?tab=FOLLOW_UP"
                className="btn btn-primary btn-sm"
                style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.4rem', fontWeight: '700' }}
              >
                <PhoneCall size={14} />
                <span>Take Action on Lead</span>
              </Link>
            </div>
          ))}

          {todayFollowUps.length === 0 && (
            <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
              No follow-ups due today. Check your Pending leads!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
