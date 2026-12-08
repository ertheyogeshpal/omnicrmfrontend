import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import Modal from '../../components/Modal';
import { Link } from 'react-router-dom';
import { Users, Plus, Trash2, CheckCircle2, XCircle, Eye } from 'lucide-react';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [report, setReport] = useState([]);
  const [reportMonth, setReportMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [reportRange, setReportRange] = useState({ startDate: '', endDate: '' });

  const fetchReport = async (monthVal = reportMonth, rangeVal = reportRange) => {
    try {
      const params = rangeVal.startDate && rangeVal.endDate
        ? `startDate=${rangeVal.startDate}&endDate=${rangeVal.endDate}`
        : `month=${monthVal}`;
      const res = await api.get(`/admin/reports/employees?${params}`);
      setReport(res.data?.data?.report || []);
    } catch (err) {
      console.error('Failed to load employee report:', err);
    }
  };

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    designation: 'Sales Representative',
    target: 20,
    dailyCallTarget: 20
  });

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.data.users);
    } catch (err) {
      console.error('Failed to fetch team users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchReport();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', form);
      setIsOpen(false);
      setForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        designation: 'Sales Representative',
        target: 20,
        dailyCallTarget: 20
      });
      fetchUsers();
      alert('Team member added successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating user');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to remove ${name}? Any leads assigned to them will be moved to unassigned.`)) {
      try {
        await api.delete(`/admin/users/${id}`);
        fetchUsers();
      } catch (err) {
        alert(err.response?.data?.message || 'Error deleting user');
      }
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      await api.put(`/admin/users/${user._id}`, { isActive: !user.isActive });
      fetchUsers();
    } catch (err) {
      alert('Failed to update user status');
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    const matchesSearch = !q || [u.name, u.email, u.phone, u.designation].some((f) => f && f.toLowerCase().includes(q));
    const matchesStatus = userStatusFilter === 'ALL' || (userStatusFilter === 'ACTIVE' ? u.isActive : !u.isActive);
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)' }}>
            Team Members (CRM Users)
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Create and manage sales agents and telecallers who handle leads
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsOpen(true)}>
          <Plus size={16} />
          <span>Add Team Member</span>
        </button>
      </div>

      {/* Search & Status Filter Bar */}
      <div className="card" style={{ padding: '0.85rem 1rem', marginBottom: '1.25rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          className="form-input"
          placeholder="Search by name, email, phone or designation..."
          value={userSearch}
          onChange={(e) => setUserSearch(e.target.value)}
          style={{ flex: 1, minWidth: '200px' }}
        />
        <select
          className="form-select"
          value={userStatusFilter}
          onChange={(e) => setUserStatusFilter(e.target.value)}
          style={{ width: 'auto', minWidth: '140px' }}
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active Only</option>
          <option value="DISABLED">Disabled Only</option>
        </select>
      </div>

      {/* Users Table (Desktop) */}
      <div className="card desktop-table-view">
        <div className="table-container">
          <table className="table-wide">
            <thead>
              <tr>
                <th>Agent Name</th>
                <th>Role & Designation</th>
                <th>Contact</th>
                <th>Assigned Leads</th>
                <th>Target vs Converted</th>
                <th>Account Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => {
                const target = u.target || 20;
                const won = u.stats?.convertedCount || 0;
                const pct = Math.min(100, Math.round((won / target) * 100));
                return (
                  <tr key={u._id}>
                    <td>
                      <div style={{ fontWeight: '700', color: 'var(--text-main)' }}>{u.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Joined {new Date(u.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-info">{u.designation}</span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8125rem' }}>{u.email}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.phone || 'No phone'}</div>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--primary)' }}>
                        {u.stats?.assignedLeadsCount || 0} Leads
                      </strong>
                    </td>
                    <td>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700', marginBottom: '0.2rem' }}>
                          <span className="badge badge-success">{won} Won</span>
                          <span style={{ color: 'var(--text-muted)' }}>Target: {target}</span>
                        </div>
                        <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden', minWidth: '100px' }}>
                          <div style={{
                            height: '100%',
                            width: `${pct}%`,
                            background: pct >= 100 ? '#10b981' : 'var(--primary)',
                            borderRadius: '999px'
                          }} />
                        </div>
                      </div>
                    </td>
                    <td>
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                      >
                        {u.isActive ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <Link
                          to={`/admin/users/${u._id}`}
                          className="btn btn-secondary btn-sm"
                          title="View Employee Dashboard"
                          style={{ color: 'var(--primary)' }}
                        >
                          <Eye size={14} />
                        </Link>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleDelete(u._id, u.name)}
                          style={{ color: 'var(--danger)' }}
                          title="Remove User"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {users.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    No team members found. Click "Add Team Member" to onboard sales agents.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Users Cards (Mobile) */}
      <div className="mobile-cards-view">
        {filteredUsers.map((u) => {
          const target = u.target || 20;
          const won = u.stats?.convertedCount || 0;
          const pct = Math.min(100, Math.round((won / target) * 100));
          return (
            <div key={u._id} className="mobile-lead-card" style={{ borderLeft: `4px solid ${u.isActive ? '#10b981' : '#ef4444'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div>
                  <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{u.name}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.designation}</div>
                </div>
                <button
                  onClick={() => handleToggleStatus(u)}
                  className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}
                  style={{ border: 'none', cursor: 'pointer', fontSize: '0.75rem' }}
                >
                  {u.isActive ? 'Active' : 'Disabled'}
                </button>
              </div>

              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                <div>{u.email}</div>
                <div>{u.phone || 'No phone'} • <strong style={{ color: 'var(--primary)' }}>{u.stats?.assignedLeadsCount || 0} Leads</strong></div>
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700', marginBottom: '0.2rem' }}>
                  <span className="badge badge-success">{won} Won</span>
                  <span style={{ color: 'var(--text-muted)' }}>Target: {target} ({pct}%)</span>
                </div>
                <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${pct}%`,
                    background: pct >= 100 ? '#10b981' : 'var(--primary)',
                    borderRadius: '999px'
                  }} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleDelete(u._id, u.name)}
                  style={{ color: 'var(--danger)', width: '100%', justifyContent: 'center' }}
                >
                  <Trash2 size={14} />
                  <span>Remove Member</span>
                </button>
              </div>
            </div>
          );
        })}
        {users.length === 0 && (
          <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No team members found. Click "Add Team Member" to onboard sales agents.
          </div>
        )}
      </div>

      {/* Monthly / Date-Range Employee Detailed Report */}
      <div className="card" style={{ padding: '1.5rem', marginTop: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '800', margin: 0 }}>
              Employee Monthly / Date-Range Work Report
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: 0 }}>
              Detailed breakdown of Assigned, Pending, Follow-Up, Won, Negative/Lost &amp; Revenue Received
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="month"
              className="form-input"
              value={reportMonth}
              onChange={(e) => {
                setReportMonth(e.target.value);
                setReportRange({ startDate: '', endDate: '' });
                fetchReport(e.target.value, { startDate: '', endDate: '' });
              }}
              style={{ width: 'auto', padding: '0.35rem 0.6rem', fontSize: '0.8125rem' }}
            />
            <input
              type="date"
              className="form-input"
              value={reportRange.startDate}
              onChange={(e) => setReportRange({ ...reportRange, startDate: e.target.value })}
              style={{ width: 'auto', padding: '0.35rem 0.6rem', fontSize: '0.8125rem' }}
            />
            <input
              type="date"
              className="form-input"
              value={reportRange.endDate}
              onChange={(e) => setReportRange({ ...reportRange, endDate: e.target.value })}
              style={{ width: 'auto', padding: '0.35rem 0.6rem', fontSize: '0.8125rem' }}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => fetchReport(reportMonth, reportRange)}
            >
              Apply Filter
            </button>
          </div>
        </div>

        <div className="table-container">
          <table className="table-wide">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Assigned</th>
                <th>Pending</th>
                <th>Follow-Up</th>
                <th>Won</th>
                <th>Negative / Lost</th>
                <th>Revenue Received</th>
              </tr>
            </thead>
            <tbody>
              {report.map((r) => (
                <tr key={r.employee._id}>
                  <td>
                    <strong style={{ color: 'var(--text-main)' }}>{r.employee.name}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.employee.designation}</div>
                  </td>
                  <td><strong>{r.assignedCount}</strong></td>
                  <td><span className="badge badge-warning">{r.pendingCount}</span></td>
                  <td><span className="badge badge-info">{r.followUpCount}</span></td>
                  <td><span className="badge badge-success">{r.wonCount}</span></td>
                  <td><span className="badge badge-danger">{r.lostCount}</span></td>
                  <td>
                    <strong style={{ color: '#10b981' }}>
                      ₹{Number(r.revenueReceived || 0).toLocaleString('en-IN')}
                    </strong>
                  </td>
                </tr>
              ))}
              {report.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                    No report data for selected period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Add Sales Team Member">
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              type="text"
              className="form-input"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Rahul Sharma"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                className="form-input"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="agent@company.com"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                className="form-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="9876543210"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input
                type="password"
                className="form-input"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min 6 chars"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Designation</label>
              <input
                type="text"
                className="form-input"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                placeholder="e.g. Telecaller / Sales Rep"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Monthly Target (Deals Won) *</label>
            <input
              type="number"
              className="form-input"
              required
              min={1}
              value={form.target}
              onChange={(e) => setForm({ ...form, target: Number(e.target.value) || 20 })}
              placeholder="e.g. 20"
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Target number of successfully converted deals/leads per month for this telecaller.
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Team Member
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageUsers;
