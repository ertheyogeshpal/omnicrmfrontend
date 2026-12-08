import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import StatCard from '../../components/StatCard';
import { ArrowLeft, Target, Clock, CheckCircle2, IndianRupee, PieChart } from 'lucide-react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import FollowUpCalendar from '../crmUser/FollowUpCalendar';

const EmployeeDetail = () => {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [empLeads, setEmpLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(''); // '' = All Time, 'YYYY-MM' = Specific Month

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const [usersRes, leadsRes] = await Promise.all([
          api.get('/admin/users'),
          api.get(`/admin/leads?assignedTo=${id}&limit=100`)
        ]);
        const foundUser = (usersRes.data?.data?.users || []).find((u) => u._id === id);
        const allLeads = leadsRes.data?.data?.leads || [];
        const filtered = allLeads.filter(
          (l) => l.assignedTo && (l.assignedTo._id === id || l.assignedTo === id)
        );
        setEmployee(foundUser || null);
        setEmpLeads(filtered);
      } catch (err) {
        console.error('Failed to load employee details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading employee dashboard...</div>;
  }

  if (!employee) {
    return (
      <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Employee not found.</p>
        <Link to="/admin/users" className="btn btn-primary btn-sm">Back to Team Members</Link>
      </div>
    );
  }

  const filteredLeads = selectedMonth
    ? empLeads.filter((l) => {
        const d = new Date(l.updatedAt || l.createdAt);
        const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        return ym === selectedMonth;
      })
    : empLeads;

  const pendingCount = filteredLeads.filter((l) => l.status === 'PENDING').length;
  const followUpCount = filteredLeads.filter((l) => l.status === 'FOLLOW_UP').length;
  const wonLeads = filteredLeads.filter((l) => l.status === 'CLOSED_WON');
  const lostCount = filteredLeads.filter((l) => l.status === 'CLOSED_LOST').length;
  const totalRevenue = wonLeads.reduce((sum, l) => sum + (Number(l.revenueReceived) || 0), 0);

  const chartOptions = {
    chart: { type: 'pie', backgroundColor: 'transparent', height: 250, reflow: true },
    title: { text: null },
    credits: { enabled: false },
    plotOptions: {
      pie: {
        innerSize: '60%',
        dataLabels: { enabled: true, format: '<b>{point.name}</b>: {point.y}' }
      }
    },
    series: [{
      name: 'Leads',
      data: [
        { name: 'Pending', y: pendingCount, color: '#f59e0b' },
        { name: 'Follow-Up', y: followUpCount, color: '#0284c7' },
        { name: 'Closed Won', y: wonLeads.length, color: '#10b981' },
        { name: 'Closed Lost', y: lostCount, color: '#ef4444' }
      ].filter((d) => d.y > 0)
    }]
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <Link to="/admin/users" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <ArrowLeft size={14} />
          <span>Back to Team Members</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8125rem', fontWeight: '700', color: 'var(--text-muted)' }}>Filter Month:</span>
          <input
            type="month"
            className="form-input"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            style={{ width: 'auto', padding: '0.35rem 0.6rem', fontSize: '0.8125rem' }}
          />
          {selectedMonth && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedMonth('')}>
              All Time
            </button>
          )}
        </div>
      </div>

      {/* Employee Profile Header */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: '0 0 0.25rem' }}>{employee.name}</h2>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            {employee.designation || 'Sales Agent'} • {employee.email} • {employee.phone || 'No phone'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className="badge badge-primary">Monthly Target: {employee.target || 20}</span>
          <span className="badge badge-info">Daily Call Target: {employee.dailyCallTarget || 20}</span>
          <span className={`badge ${employee.isActive ? 'badge-success' : 'badge-danger'}`}>
            {employee.isActive ? 'Active' : 'Disabled'}
          </span>
        </div>
      </div>

      {/* KPIs */}
      <div className="stat-cards-grid" style={{ marginBottom: '1.5rem' }}>
        <StatCard title="Assigned Leads" value={filteredLeads.length} icon={<Target size={22} />} color="primary" />
        <StatCard title="In Follow-Up" value={followUpCount} icon={<Clock size={22} />} color="info" />
        <StatCard title="Closed Won" value={wonLeads.length} icon={<CheckCircle2 size={22} />} color="success" />
        <StatCard title="Revenue Received" value={`₹${totalRevenue.toLocaleString('en-IN')}`} icon={<IndianRupee size={22} />} color="success" />
      </div>

      {/* Pipeline Chart */}
      {empLeads.length > 0 && (
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <PieChart size={18} color="var(--primary)" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: '800', margin: 0 }}>Lead Pipeline Breakdown</h3>
          </div>
          <HighchartsReact highcharts={Highcharts} options={chartOptions} />
        </div>
      )}

      {/* Employee Calendar (Follow-ups, Won & Negative/Lost) */}
      <div style={{ marginBottom: '1.5rem' }}>
        <FollowUpCalendar leadsProp={filteredLeads} embedded />
      </div>

      {/* Assigned Leads List */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: '800', marginBottom: '1rem' }}>
          Assigned Leads ({filteredLeads.length})
        </h3>
        {filteredLeads.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No leads assigned to this employee yet.
          </div>
        ) : (
          <div className="table-container">
            <table className="table-compact" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Mobile</th>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Revenue (₹)</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((l) => (
                  <tr key={l._id}>
                    <td><strong>{l.name}</strong></td>
                    <td>{l.mobile || l.phone}</td>
                    <td><span className="badge badge-info">{l.serviceRequired || 'General'}</span></td>
                    <td><span className="badge badge-warning">{l.status}</span></td>
                    <td><strong>{l.revenueReceived ? `₹${Number(l.revenueReceived).toLocaleString('en-IN')}` : '-'}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeDetail;
