import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import Modal from '../../components/Modal';
import { Layers, ArrowRight, Eye, Plus } from 'lucide-react';

const LeadGroups = () => {
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAgentByGroup, setSelectedAgentByGroup] = useState({});
  const [assigningGroup, setAssigningGroup] = useState(null);
  const [viewGroupModal, setViewGroupModal] = useState(null);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [savedGroups, setSavedGroups] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('digicrm_lead_groups') || '[]');
    } catch {
      return [];
    }
  });

  const handleCreateGroup = (e) => {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed) return;
    const updated = Array.from(new Set([...savedGroups, trimmed]));
    setSavedGroups(updated);
    localStorage.setItem('digicrm_lead_groups', JSON.stringify(updated));
    setNewGroupName('');
    setIsCreateGroupOpen(false);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [leadsRes, usersRes] = await Promise.all([
        api.get('/admin/leads'),
        api.get('/admin/users')
      ]);
      setLeads(leadsRes.data?.data?.leads || []);
      setUsers(usersRes.data?.data?.users || []);
    } catch (err) {
      console.error('Failed to load lead groups:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Group leads by groupName + include savedGroups
  const groupsMap = {};
  for (const sg of savedGroups) {
    if (sg && !groupsMap[sg]) {
      groupsMap[sg] = { name: sg, total: 0, unassigned: 0, assigned: 0, won: 0, items: [] };
    }
  }
  for (const l of leads) {
    const gName = (l.groupName || '').trim();
    if (!gName) continue;
    if (!groupsMap[gName]) {
      groupsMap[gName] = {
        name: gName,
        total: 0,
        unassigned: 0,
        assigned: 0,
        won: 0,
        items: []
      };
    }
    groupsMap[gName].items.push(l);
    groupsMap[gName].total += 1;
    if (l.assignedTo) groupsMap[gName].assigned += 1;
    else groupsMap[gName].unassigned += 1;
    if (l.status === 'CLOSED_WON') groupsMap[gName].won += 1;
  }

  const groups = Object.values(groupsMap).sort((a, b) => b.total - a.total);

  const handleAssignGroup = async (groupName) => {
    const assignedTo = selectedAgentByGroup[groupName];
    if (!assignedTo) {
      alert('Please select an employee first.');
      return;
    }
    try {
      setAssigningGroup(groupName);
      const res = await api.post('/admin/leads/assign-group', {
        groupName,
        assignedTo
      });
      alert(res.data?.message || `Group "${groupName}" updated successfully!`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign group');
    } finally {
      setAssigningGroup(null);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Layers size={24} color="var(--primary)" />
            <span>Lead Groups &amp; Bulk Assignment</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Assign an entire group of leads (e.g. Facebook Ads, Indiamart, Expo) to any employee in 1 click
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="badge badge-primary" style={{ fontSize: '0.8125rem', padding: '0.4rem 0.85rem' }}>
            {groups.length} Active Groups
          </span>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setIsCreateGroupOpen(true)}>
            <Plus size={15} />
            <span>New Lead Group</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading lead groups...
        </div>
      ) : groups.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No lead groups found yet. Add a <strong>Lead Group Name</strong> while importing Excel or creating a lead.
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))',
          gap: '1.25rem'
        }}>
          {groups.map((g) => (
            <div key={g.name} className="card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--primary)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
                    {g.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setViewGroupModal(g)}
                    className="badge badge-primary"
                    style={{ border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                    title="View leads in this group"
                  >
                    <Eye size={12} />
                    <span>{g.total} Leads</span>
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', background: '#f8fafc', padding: '0.6rem', borderRadius: '8px', textAlign: 'center' }}>
                  <div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Unassigned</div>
                    <div style={{ fontWeight: '800', color: '#f59e0b' }}>{g.unassigned}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Assigned</div>
                    <div style={{ fontWeight: '800', color: '#0284c7' }}>{g.assigned}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Won</div>
                    <div style={{ fontWeight: '800', color: '#10b981' }}>{g.won}</div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.85rem' }}>
                <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: 0 }}>
                  Assign Entire Group to Employee:
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <select
                    className="form-select"
                    value={selectedAgentByGroup[g.name] || ''}
                    onChange={(e) => setSelectedAgentByGroup((prev) => ({ ...prev, [g.name]: e.target.value }))}
                    style={{ flex: 1, fontSize: '0.8125rem' }}
                  >
                    <option value="">Select Employee...</option>
                    {users.map((u) => (
                      <option key={u._id} value={u._id}>{u.name}</option>
                    ))}
                    <option value="unassign">-- Unassign All --</option>
                  </select>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={!selectedAgentByGroup[g.name] || assigningGroup === g.name}
                    onClick={() => handleAssignGroup(g.name)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', whiteSpace: 'nowrap' }}
                  >
                    <span>{assigningGroup === g.name ? '...' : 'Assign'}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Group Leads List Modal */}
      <Modal
        isOpen={!!viewGroupModal}
        onClose={() => setViewGroupModal(null)}
        title={viewGroupModal ? `${viewGroupModal.name} (${viewGroupModal.total} Leads)` : 'Group Leads'}
        maxWidth="720px"
      >
        {viewGroupModal && (
          <div style={{ maxHeight: '65vh', overflowY: 'auto' }}>
            <table className="table-compact" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Mobile</th>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                </tr>
              </thead>
              <tbody>
                {viewGroupModal.items.map((lead) => (
                  <tr key={lead._id}>
                    <td><strong>{lead.name}</strong></td>
                    <td>{lead.mobile || lead.phone}</td>
                    <td><span className="badge badge-info">{lead.serviceRequired || 'General'}</span></td>
                    <td><span className="badge badge-warning">{lead.status}</span></td>
                    <td>{lead.assignedTo ? lead.assignedTo.name : <span className="badge badge-slate">Unassigned</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      {/* Create Lead Group Modal */}
      <Modal isOpen={isCreateGroupOpen} onClose={() => setIsCreateGroupOpen(false)} title="Create New Lead Group">
        <form onSubmit={handleCreateGroup}>
          <div className="form-group">
            <label className="form-label">Group Name *</label>
            <input
              type="text"
              className="form-input"
              required
              placeholder="e.g. Facebook Ads, Indiamart, Expo 2026..."
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsCreateGroupOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Group</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LeadGroups;
