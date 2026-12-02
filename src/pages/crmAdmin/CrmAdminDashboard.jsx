import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import StatCard from '../../components/StatCard';
import { Target, Users, CheckCircle2, Clock, XCircle, UserCheck, ArrowUpRight, TrendingUp, PieChart, Award, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';

const CrmAdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setData(res.data.data);
      } catch (err) {
        console.error('Failed to load admin dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading company analytics and sales performance...
      </div>
    );
  }

  const {
    counts = {},
    agentPerformance = [],
    monthlyTrends = [],
    pipelineBreakdown = [],
    recentLeads = []
  } = data || {};

  // Highchart 1: Pipeline Stage Distribution (Donut Chart)
  const donutData = pipelineBreakdown.length > 0
    ? pipelineBreakdown.map(p => ({
        name: p.label || p.name,
        y: p.count,
        color: p.color || (p.category === 'CLOSED_WON' ? '#10b981' : p.category === 'FOLLOW_UP' ? '#0284c7' : p.category === 'CLOSED_LOST' ? '#ef4444' : '#f59e0b')
      })).filter(d => d.y > 0)
    : [
        { name: 'Pending Initial Contact', y: counts.pendingLeads || 0, color: '#f59e0b' },
        { name: 'In Follow-up / Discussion', y: counts.followUpLeads || 0, color: '#0284c7' },
        { name: 'Closed Won (Converted)', y: counts.wonLeads || 0, color: '#10b981' },
        { name: 'Closed Lost', y: counts.lostLeads || 0, color: '#ef4444' }
      ].filter(d => d.y > 0);

  const pipelineChartOptions = {
    chart: {
      type: 'pie',
      backgroundColor: 'transparent',
      height: 290,
      reflow: true,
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
        dataLabels: {
          enabled: true,
          format: '<b>{point.name}</b>: {point.y}',
          style: { fontSize: '11px', color: '#475569', textOutline: 'none' }
        },
        showInLegend: true
      }
    },
    legend: {
      align: 'center',
      verticalAlign: 'bottom',
      layout: 'horizontal',
      itemStyle: { fontSize: '12px', color: '#334155' }
    },
    series: [
      {
        name: 'Leads',
        colorByPoint: true,
        data: donutData.length > 0 ? donutData : [{ name: 'No Leads Yet', y: 1, color: '#e2e8f0' }]
      }
    ]
  };

  // Highchart 2: Monthly Lead Acquisition & Conversions Trends (Spline Area)
  const trendCategories = monthlyTrends.map(m => m.month);
  const trendAcquired = monthlyTrends.map(m => m.acquired);
  const trendWon = monthlyTrends.map(m => m.won);

  const trendsChartOptions = {
    chart: {
      type: 'areaspline',
      backgroundColor: 'transparent',
      height: 290,
      reflow: true,
      style: { fontFamily: 'inherit' }
    },
    title: { text: null },
    credits: { enabled: false },
    xAxis: {
      categories: trendCategories.length > 0 ? trendCategories : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      labels: { style: { color: '#64748b', fontSize: '11px' } },
      lineColor: '#e2e8f0'
    },
    yAxis: {
      title: { text: 'Number of Leads', style: { color: '#64748b', fontSize: '11px' } },
      min: 0,
      allowDecimals: false,
      gridLineColor: '#f1f5f9'
    },
    tooltip: {
      shared: true,
      valueSuffix: ' leads'
    },
    plotOptions: {
      areaspline: {
        fillOpacity: 0.15,
        marker: { radius: 4 }
      }
    },
    legend: {
      align: 'center',
      verticalAlign: 'bottom',
      layout: 'horizontal',
      itemStyle: { fontSize: '12px', color: '#334155' }
    },
    series: [
      {
        name: 'New Leads Inquired',
        data: trendAcquired.length > 0 ? trendAcquired : [0, 0, 0, 0, 0, 0],
        color: '#4f46e5'
      },
      {
        name: 'Deals Won / Converted',
        data: trendWon.length > 0 ? trendWon : [0, 0, 0, 0, 0, 0],
        color: '#10b981'
      }
    ]
  };

  // Highchart 3: Telecaller Target vs Won Conversions (Column Chart)
  const agentNames = agentPerformance.map(a => a.user?.name || 'Agent');
  const agentAssignedData = agentPerformance.map(a => a.assigned || 0);
  const agentWonData = agentPerformance.map(a => a.won || 0);
  const agentTargetData = agentPerformance.map(a => a.target || 20);

  const performanceChartOptions = {
    chart: {
      type: 'column',
      backgroundColor: 'transparent',
      height: 290,
      reflow: true,
      style: { fontFamily: 'inherit' }
    },
    title: { text: null },
    credits: { enabled: false },
    xAxis: {
      categories: agentNames.length > 0 ? agentNames : ['No Agents'],
      labels: { style: { color: '#64748b', fontSize: '11px' } },
      lineColor: '#e2e8f0'
    },
    yAxis: {
      title: { text: 'Leads / Deals', style: { color: '#64748b', fontSize: '11px' } },
      min: 0,
      allowDecimals: false,
      gridLineColor: '#f1f5f9'
    },
    tooltip: {
      shared: true
    },
    plotOptions: {
      column: {
        borderRadius: 4,
        pointPadding: 0.1,
        groupPadding: 0.15
      }
    },
    legend: {
      align: 'center',
      verticalAlign: 'bottom',
      layout: 'horizontal',
      itemStyle: { fontSize: '12px', color: '#334155' }
    },
    series: [
      {
        name: 'Assigned Leads',
        data: agentAssignedData.length > 0 ? agentAssignedData : [0],
        color: '#4f46e5'
      },
      {
        name: 'Deals Won (Converted)',
        data: agentWonData.length > 0 ? agentWonData : [0],
        color: '#10b981'
      },
      {
        name: 'Monthly Target',
        data: agentTargetData.length > 0 ? agentTargetData : [20],
        color: '#f59e0b'
      }
    ]
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)' }}>
            Sales & Leads Performance
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Real-time tracking of team leads, assignment statuses, telecaller targets, and pipeline analytics
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/admin/leads" className="btn btn-primary">
            <span>Manage Leads</span>
            <ArrowUpRight size={16} />
          </Link>
          <Link to="/admin/users" className="btn btn-secondary">
            <span>Team Members</span>
          </Link>
          <Link to="/admin/pipeline-settings" className="btn btn-secondary" title="Configure dynamic pipeline stages">
            <SlidersHorizontal size={16} />
            <span>Pipeline Settings</span>
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid - 2x2 on Mobile, full row on Desktop */}
      <div className="stat-cards-grid" style={{ marginBottom: '1.75rem' }}>
        <StatCard
          title="Total Leads"
          value={counts.totalLeads || 0}
          icon={<Target size={22} />}
          subtitle={`${counts.unassignedLeads || 0} unassigned`}
          color="primary"
        />
        <StatCard
          title="Pending Contact"
          value={counts.pendingLeads || 0}
          icon={<Clock size={22} />}
          subtitle="Initial outreach"
          color="warning"
        />
        <StatCard
          title="In Follow-up"
          value={counts.followUpLeads || 0}
          icon={<Target size={22} />}
          subtitle="Active pipeline"
          color="info"
        />
        <StatCard
          title="Closed Won"
          value={counts.wonLeads || 0}
          icon={<CheckCircle2 size={22} />}
          subtitle="Converted deals"
          color="success"
        />
        <StatCard
          title="Team Members"
          value={counts.totalUsers || 0}
          icon={<Users size={22} />}
          subtitle={`${counts.activeUsers || 0} Active Agents`}
          color="primary"
        />
      </div>

      {/* Highcharts Visualizations Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))', gap: '1.5rem', marginBottom: '1.75rem' }}>
        {/* Chart 1: Pipeline Breakdown Donut */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PieChart size={18} color="var(--primary)" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
                Lead Pipeline Distribution
              </h3>
            </div>
            <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
              {counts.totalLeads || 0} Leads
            </span>
          </div>
          <HighchartsReact highcharts={Highcharts} options={pipelineChartOptions} />
        </div>

        {/* Chart 2: Monthly Acquisition & Won Conversion Trends */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={18} color="#10b981" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
                Inquiries & Conversion Trends
              </h3>
            </div>
            <span className="badge badge-success" style={{ fontSize: '0.75rem' }}>
              Last 6 Months
            </span>
          </div>
          <HighchartsReact highcharts={Highcharts} options={trendsChartOptions} />
        </div>
      </div>

      {/* Chart 3: Telecaller Target vs Won Column Chart */}
      {agentPerformance.length > 0 && (
        <div className="card" style={{ padding: '1.25rem', marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award size={18} color="#f59e0b" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
                Telecaller Performance & Monthly Target Tracking
              </h3>
            </div>
            <Link to="/admin/users" style={{ fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: '700', textDecoration: 'none' }}>
              Manage Targets & Users →
            </Link>
          </div>
          <HighchartsReact highcharts={Highcharts} options={performanceChartOptions} />
        </div>
      )}

      {/* Employee Complete Data & Target Progress */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))', gap: '1.5rem' }}>
        {/* Complete Employee Performance Table */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '800', margin: 0 }}>
              Team Performance & Target Progress
            </h3>
            <Link to="/admin/users" style={{ fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: '700', textDecoration: 'none' }}>
              Manage Team →
            </Link>
          </div>

          {/* Desktop Table View */}
          <div className="desktop-table-view" style={{ width: '100%', overflowX: 'auto' }}>
            <table className="table-compact" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ padding: '0.5rem 0.5rem' }}>Agent Name</th>
                  <th style={{ textAlign: 'center', padding: '0.5rem 0.35rem', whiteSpace: 'nowrap' }}>Assigned</th>
                  <th style={{ textAlign: 'center', padding: '0.5rem 0.35rem', whiteSpace: 'nowrap' }}>Pending</th>
                  <th style={{ textAlign: 'center', padding: '0.5rem 0.35rem', whiteSpace: 'nowrap' }}>Follow-ups</th>
                  <th style={{ textAlign: 'center', padding: '0.5rem 0.35rem', whiteSpace: 'nowrap' }}>Won / Target</th>
                  <th style={{ textAlign: 'center', padding: '0.5rem 0.35rem', whiteSpace: 'nowrap' }}>Progress</th>
                </tr>
              </thead>
              <tbody>
                {agentPerformance.map((item) => {
                  const target = item.target || 20;
                  const won = item.won || 0;
                  const pct = Math.min(100, Math.round((won / target) * 100));

                  return (
                    <tr key={item.user?._id}>
                      <td style={{ padding: '0.55rem 0.5rem' }}>
                        <div style={{ fontWeight: '700', fontSize: '0.875rem' }}>{item.user?.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.user?.designation || 'Sales Agent'}</div>
                      </td>
                      <td style={{ textAlign: 'center', padding: '0.55rem 0.35rem' }}><strong>{item.assigned}</strong></td>
                      <td style={{ textAlign: 'center', padding: '0.55rem 0.35rem' }}>
                        <span className="badge badge-warning" style={{ fontSize: '0.72rem', padding: '0.15rem 0.45rem' }}>{item.pending}</span>
                      </td>
                      <td style={{ textAlign: 'center', padding: '0.55rem 0.35rem' }}>
                        <span className="badge badge-info" style={{ fontSize: '0.72rem', padding: '0.15rem 0.45rem' }}>{item.followUp}</span>
                      </td>
                      <td style={{ textAlign: 'center', padding: '0.55rem 0.35rem' }}>
                        <span className="badge badge-success" style={{ fontSize: '0.72rem', padding: '0.15rem 0.45rem' }}>
                          {won} / {target}
                        </span>
                      </td>
                      <td style={{ padding: '0.55rem 0.5rem', minWidth: '90px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <div style={{ flex: 1, height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                            <div style={{
                              height: '100%',
                              width: `${pct}%`,
                              background: pct >= 100 ? '#10b981' : pct >= 50 ? '#4f46e5' : '#f59e0b',
                              borderRadius: '999px'
                            }} />
                          </div>
                          <span style={{ fontSize: '0.6875rem', fontWeight: '800', color: pct >= 100 ? '#10b981' : '#475569' }}>
                            {pct}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {agentPerformance.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                      No agents created yet. Add team members to assign leads.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards View */}
          <div className="mobile-cards-view">
            {agentPerformance.map((item) => {
              const target = item.target || 20;
              const won = item.won || 0;
              const pct = Math.min(100, Math.round((won / target) * 100));

              return (
                <div key={item.user?._id} className="mobile-lead-card" style={{ borderLeft: '4px solid var(--primary)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <div>
                      <strong style={{ fontSize: '0.9375rem', color: 'var(--text-main)' }}>{item.user?.name}</strong>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.user?.designation || 'Sales Agent'}</div>
                    </div>
                    <span className="badge badge-success" style={{ fontSize: '0.75rem', fontWeight: '700' }}>
                      {won} / {target} Won
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', background: '#f8fafc', padding: '0.5rem', borderRadius: '8px', marginBottom: '0.6rem', textAlign: 'center' }}>
                    <div>
                      <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Assigned</div>
                      <div style={{ fontWeight: '800', fontSize: '0.875rem' }}>{item.assigned}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Pending</div>
                      <div style={{ fontWeight: '800', fontSize: '0.875rem', color: '#f59e0b' }}>{item.pending}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Follow-ups</div>
                      <div style={{ fontWeight: '800', fontSize: '0.875rem', color: '#0284c7' }}>{item.followUp}</div>
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6875rem', fontWeight: '700', marginBottom: '0.2rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Target Progress</span>
                      <span style={{ color: pct >= 100 ? '#10b981' : 'var(--primary)' }}>{pct}%</span>
                    </div>
                    <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${pct}%`,
                        background: pct >= 100 ? '#10b981' : pct >= 50 ? '#4f46e5' : '#f59e0b',
                        borderRadius: '999px'
                      }} />
                    </div>
                  </div>
                </div>
              );
            })}
            {agentPerformance.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                No agents created yet. Add team members to assign leads.
              </div>
            )}
          </div>
        </div>

        {/* Recent Leads */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '800', margin: 0 }}>
              Latest Incoming Leads
            </h3>
            <Link to="/admin/leads" style={{ fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: '700', textDecoration: 'none' }}>
              View All Leads →
            </Link>
          </div>

          {/* Desktop Table View */}
          <div className="desktop-table-view" style={{ width: '100%', overflowX: 'auto' }}>
            <table className="table-compact" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th>Client Name</th>
                  <th>Service Required</th>
                  <th>Status</th>
                  <th>Assigned Agent</th>
                </tr>
              </thead>
              <tbody>
                {recentLeads.map((lead) => (
                  <tr key={lead._id}>
                    <td>
                      <div style={{ fontWeight: '700' }}>{lead.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{lead.mobile || lead.phone}</div>
                    </td>
                    <td>
                      <span className="badge badge-info" style={{ fontWeight: '600' }}>
                        {lead.serviceRequired || 'General Service'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${
                        lead.status === 'CLOSED_WON' ? 'badge-success' :
                        lead.status === 'FOLLOW_UP' ? 'badge-info' :
                        lead.status === 'CLOSED_LOST' ? 'badge-danger' : 'badge-warning'
                      }`}>
                        {lead.status}
                      </span>
                    </td>
                    <td>
                      {lead.assignedTo ? (
                        <span style={{ fontWeight: '600', fontSize: '0.8125rem' }}>{lead.assignedTo.name}</span>
                      ) : (
                        <span className="badge badge-slate">Unassigned</span>
                      )}
                    </td>
                  </tr>
                ))}
                {recentLeads.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No incoming leads recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards View */}
          <div className="mobile-cards-view">
            {recentLeads.map((lead) => (
              <div key={lead._id} className="mobile-lead-card" style={{
                borderLeft: `4px solid ${
                  lead.status === 'CLOSED_WON' ? '#10b981' :
                  lead.status === 'FOLLOW_UP' ? '#0284c7' :
                  lead.status === 'CLOSED_LOST' ? '#ef4444' : '#f59e0b'
                }`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.35rem' }}>
                  <div>
                    <strong style={{ fontSize: '0.9375rem', color: 'var(--text-main)' }}>{lead.name}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{lead.mobile || lead.phone}</div>
                  </div>
                  <span className={`badge ${
                    lead.status === 'CLOSED_WON' ? 'badge-success' :
                    lead.status === 'FOLLOW_UP' ? 'badge-info' :
                    lead.status === 'CLOSED_LOST' ? 'badge-danger' : 'badge-warning'
                  }`} style={{ fontSize: '0.6875rem' }}>
                    {lead.status}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', fontSize: '0.75rem' }}>
                  <span className="badge badge-info" style={{ fontWeight: '600' }}>
                    {lead.serviceRequired || 'General Service'}
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {lead.assignedTo ? (
                      <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>👤 {lead.assignedTo.name}</span>
                    ) : (
                      <span className="badge badge-slate">Unassigned</span>
                    )}
                  </span>
                </div>
              </div>
            ))}
            {recentLeads.length === 0 && (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                No incoming leads recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CrmAdminDashboard;
