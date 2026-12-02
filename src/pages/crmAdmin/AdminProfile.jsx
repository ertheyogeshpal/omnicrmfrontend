import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
  Building2,
  User,
  Lock,
  Mail,
  Phone,
  MapPin,
  Save,
  CheckCircle2,
  Shield,
  Eye,
  EyeOff,
  Sparkles,
  CreditCard,
  Briefcase
} from 'lucide-react';

const AdminProfile = () => {
  const { user: authUser, updateCurrentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('DETAILS'); // 'DETAILS' | 'PASSWORD'

  // Loading & Saving States
  const [loading, setLoading] = useState(true);
  const [savingDetails, setSavingDetails] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Unified Form State
  const [formData, setFormData] = useState({
    // Admin Details
    name: '',
    email: '',
    phone: '',
    designation: 'CRM Administrator',
    // Company Details
    companyName: '',
    companyEmail: '',
    companyPhone: '',
    companyAddress: ''
  });

  const [subscription, setSubscription] = useState(null);

  // Password Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/profile');
      const { user, tenant } = res.data?.data || {};

      setFormData({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        designation: user?.designation || 'CRM Administrator',
        companyName: tenant?.companyName || '',
        companyEmail: tenant?.email || '',
        companyPhone: tenant?.phone || '',
        companyAddress: tenant?.address || ''
      });
      setSubscription(tenant?.subscription);
    } catch (err) {
      console.error('Failed to load admin profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Save Unified Profile & Company Details
  const handleSaveDetails = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.companyName.trim()) {
      alert('Admin Name, Email, and Company Name are required.');
      return;
    }

    try {
      setSavingDetails(true);
      const res = await api.put('/admin/profile', {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        designation: formData.designation.trim(),
        companyName: formData.companyName.trim(),
        companyEmail: formData.companyEmail.trim(),
        companyPhone: formData.companyPhone.trim(),
        companyAddress: formData.companyAddress.trim()
      });

      if (updateCurrentUser && res.data?.data?.user) {
        updateCurrentUser(res.data.data.user);
      }
      alert('Company and Admin details updated successfully!');
      fetchProfile();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating details');
    } finally {
      setSavingDetails(false);
    }
  };

  // Change Admin Password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      alert('Please fill both current and new password');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      alert('New password must be at least 6 characters long');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New password and confirm password do not match');
      return;
    }

    try {
      setSavingPassword(true);
      await api.put('/admin/profile/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      alert('Password updated successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error changing password');
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading profile and company details...</div>;
  }

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
        borderRadius: '14px',
        padding: '2rem',
        color: '#ffffff',
        marginBottom: '1.5rem',
        boxShadow: '0 4px 20px -2px rgba(49, 46, 129, 0.25)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.15)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.75rem',
            fontWeight: '900',
            border: '2px solid rgba(255, 255, 255, 0.2)'
          }}>
            {formData.companyName ? formData.companyName.charAt(0).toUpperCase() : 'C'}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, color: '#ffffff' }}>
                {formData.companyName || 'Business Organization'}
              </h2>
              <span style={{
                background: '#10b981',
                color: '#ffffff',
                fontSize: '0.6875rem',
                fontWeight: '800',
                padding: '0.2rem 0.5rem',
                borderRadius: '6px'
              }}>
                ACTIVE
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '0.875rem', color: '#c7d2fe' }}>
              Admin: <strong>{formData.name}</strong> • {formData.email}
            </p>
          </div>
        </div>

        {subscription && (
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            padding: '0.75rem 1rem',
            borderRadius: '10px',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            fontSize: '0.8125rem'
          }}>
            <div style={{ color: '#a5b4fc', fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: '700' }}>
              Current Plan
            </div>
            <div style={{ fontWeight: '800', fontSize: '1rem', color: '#ffffff' }}>
              {subscription.planName || 'Active Tier'}
            </div>
          </div>
        )}
      </div>

      {/* Navigation Tabs: Unified Details vs Security */}
      <div className="tabs" style={{ marginBottom: '1.5rem' }}>
        <button
          className={`tab-btn ${activeTab === 'DETAILS' ? 'active' : ''}`}
          onClick={() => setActiveTab('DETAILS')}
        >
          <Building2 size={16} />
          <span>Company & Admin Details</span>
        </button>

        <button
          className={`tab-btn ${activeTab === 'PASSWORD' ? 'active' : ''}`}
          onClick={() => setActiveTab('PASSWORD')}
        >
          <Lock size={16} />
          <span>Security & Password</span>
        </button>
      </div>

      {/* TAB 1: Unified Company and Admin Details */}
      {activeTab === 'DETAILS' && (
        <form onSubmit={handleSaveDetails}>
          {/* Section 1: Company Profile Details */}
          <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <Building2 size={20} color="var(--primary)" />
              <h3 style={{ fontSize: '1.125rem', fontWeight: '800', margin: 0 }}>
                Company Organization Profile
              </h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '1.25rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Company Name *</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Apex Technologies Pvt Ltd"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Official Support / Business Email</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="e.g. contact@apextech.com"
                  value={formData.companyEmail}
                  onChange={(e) => setFormData({ ...formData, companyEmail: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Company Helpline / Contact Phone</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. +91 98765 43210"
                  value={formData.companyPhone}
                  onChange={(e) => setFormData({ ...formData, companyPhone: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Headquarters / Office Address</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Suite 402, Cyber Tower, Sector 62, Noida"
                  value={formData.companyAddress}
                  onChange={(e) => setFormData({ ...formData, companyAddress: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Admin Account Profile */}
          <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <User size={20} color="var(--primary)" />
              <h3 style={{ fontSize: '1.125rem', fontWeight: '800', margin: 0 }}>
                Admin Account & Contact
              </h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '1.25rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Administrator Full Name *</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Vikas Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Admin Login Email *</label>
                <input
                  type="email"
                  className="form-input"
                  required
                  placeholder="admin@apextech.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Used for logging into the CRM Admin portal.
                </span>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Personal Mobile / WhatsApp</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="9876543210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Designation / Role Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Managing Director / Founder"
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginBottom: '2rem' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={savingDetails}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: '700', padding: '0.7rem 1.5rem' }}
            >
              <Save size={16} />
              <span>{savingDetails ? 'Saving Changes...' : 'Save Profile & Company Details'}</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: Security & Password */}
      {activeTab === 'PASSWORD' && (
        <div className="card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
            <Lock size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.125rem', fontWeight: '800', margin: 0 }}>
              Change Admin Portal Password
            </h3>
          </div>

          <form onSubmit={handleChangePassword} style={{ maxWidth: '480px' }}>
            <div className="form-group">
              <label className="form-label">Current Password *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  className="form-input"
                  required
                  placeholder="Enter your current password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-muted)'
                  }}
                >
                  {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">New Password * (Min 6 characters)</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  className="form-input"
                  required
                  minLength={6}
                  placeholder="Enter strong new password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-muted)'
                  }}
                >
                  {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm New Password *</label>
              <input
                type="password"
                className="form-input"
                required
                placeholder="Re-type new password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={savingPassword}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: '700', marginTop: '0.5rem' }}
            >
              <Shield size={16} />
              <span>{savingPassword ? 'Updating Password...' : 'Update Password'}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminProfile;
