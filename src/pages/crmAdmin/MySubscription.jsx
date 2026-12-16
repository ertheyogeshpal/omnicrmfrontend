import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import Modal from '../../components/Modal';
import {
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Users,
  Target,
  Calendar,
  Sparkles,
  Eye,
  ArrowUpRight,
  MessageCircle,
  Clock,
  ShieldCheck,
  Check,
  HelpCircle,
  Phone
} from 'lucide-react';
import { getWhatsAppLink } from '../../utils/commLinks';

const MySubscription = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cycleFilter, setCycleFilter] = useState('ALL');

  // Modals
  const [viewPlanModal, setViewPlanModal] = useState(null); // null or plan object
  const [upgradePlanModal, setUpgradePlanModal] = useState(null); // null or plan object
  const [upgradeNotes, setUpgradeNotes] = useState('');
  const [submittingUpgrade, setSubmittingUpgrade] = useState(false);
  const [payingPlanId, setPayingPlanId] = useState(null);
  const [autoPayLoading, setAutoPayLoading] = useState(false);

  const handleEnableAutoPay = async () => {
    if (!window.Razorpay) {
      alert('Razorpay SDK failed to load. Please refresh and try again.');
      return;
    }
    try {
      setAutoPayLoading(true);
      const res = await api.post('/admin/subscription/setup-autopay');
      const { subscriptionId, displayAmount, cycleLabel, keyId } = res.data.data;

      const options = {
        key: keyId,
        subscription_id: subscriptionId,
        name: 'DigiCRM',
        description: `UPI AutoPay: ${subscription?.planName} (₹${displayAmount} / ${cycleLabel})`,
        handler: async function (response) {
          try {
            const verifyRes = await api.post('/admin/subscription/verify-autopay', {
              razorpay_subscription_id: response.razorpay_subscription_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            alert(verifyRes.data?.message || 'AutoPay activated!');
            fetchSubscription();
          } catch (err) {
            alert(err.response?.data?.message || 'AutoPay verification failed.');
          }
        },
        theme: { color: '#4f46e5' }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        alert(`AutoPay setup failed: ${resp.error?.description || 'Please try again.'}`);
      });
      rzp.open();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to setup AutoPay');
    } finally {
      setAutoPayLoading(false);
    }
  };

  const handleCancelAutoPay = async () => {
    if (!window.confirm('Are you sure you want to cancel your UPI AutoPay mandate?')) return;
    try {
      setAutoPayLoading(true);
      const res = await api.post('/admin/subscription/cancel-autopay');
      alert(res.data?.message || 'AutoPay cancelled.');
      fetchSubscription();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel AutoPay');
    } finally {
      setAutoPayLoading(false);
    }
  };

  const handlePayWithRazorpay = async (plan) => {
    if (!window.Razorpay) {
      alert('Razorpay SDK failed to load. Please refresh the page and try again.');
      return;
    }

    try {
      setPayingPlanId(plan._id);
      const res = await api.post('/admin/subscription/create-order', { planId: plan._id });
      const { orderId, amount, currency, keyId } = res.data.data;

      const options = {
        key: keyId,
        amount,
        currency,
        name: 'DigiCRM',
        description: `${plan.name} Subscription (${plan.durationDays || 30} Days)`,
        order_id: orderId,
        handler: async function (response) {
          try {
            const verifyRes = await api.post('/admin/subscription/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              planId: plan._id
            });
            alert(verifyRes.data?.message || 'Payment successful! Plan activated.');
            fetchSubscription();
          } catch (err) {
            alert(err.response?.data?.message || 'Payment verification failed. Please contact support.');
          }
        },
        theme: {
          color: '#4f46e5'
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        alert(`Payment failed: ${response.error?.description || 'Please try again.'}`);
      });
      rzp.open();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to initiate Razorpay payment');
    } finally {
      setPayingPlanId(null);
    }
  };

  const fetchSubscription = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/subscription');
      setData(res.data.data);
    } catch (err) {
      console.error('Failed to load subscription:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscription();
  }, []);

  const handleRequestUpgrade = async (e) => {
    e.preventDefault();
    if (!upgradePlanModal?._id) return;
    try {
      setSubmittingUpgrade(true);
      const res = await api.post('/admin/subscription/upgrade-request', {
        planId: upgradePlanModal._id,
        notes: upgradeNotes
      });
      alert(res.data?.message || 'Upgrade request submitted successfully!');
      setUpgradePlanModal(null);
      setUpgradeNotes('');
      fetchSubscription();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit upgrade request');
    } finally {
      setSubmittingUpgrade(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading subscription details...</div>;
  }

  const { subscription, usage, availablePlans = [], supportContact = {} } = data || {};
  const currentPlanCode = subscription?.planCode;
  const isExpired = usage?.isExpired;

  // Format WhatsApp Link for Upgrade
  const getWhatsAppUpgradeLink = (planName) => {
    const phone = supportContact.whatsapp || '+91 98765 43210';
    const text = encodeURIComponent(`Hello DigiCRM Team, I am Admin of ${subscription?.tenantId?.companyName || 'our company'}. We would like to upgrade / inquire about the "${planName || subscription?.planName}" subscription plan.`);
    return `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${text}`;
  };

  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CreditCard size={24} color="var(--primary)" />
            <span>My Subscription</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Manage active subscription, view plan specifications, quota usage, and explore other plans
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <a
            href={getWhatsAppUpgradeLink(subscription?.planName)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#16a34a' }}
          >
            <MessageCircle size={16} />
            <span>Billing Support</span>
          </a>
        </div>
      </div>

      {/* Plan Status Banner if Expired or Low Days */}
      {isExpired ? (
        <div style={{
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '10px',
          padding: '1rem 1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          color: '#991b1b'
        }}>
          <AlertTriangle size={22} color="#dc2626" />
          <div style={{ flex: 1, fontSize: '0.875rem' }}>
            <strong>Subscription Plan Expired:</strong> Your plan expired on {new Date(subscription?.endDate).toLocaleDateString()}. Please renew or upgrade your plan to continue adding new team users and managing workflows.
          </div>
        </div>
      ) : usage?.daysRemaining <= 7 ? (
        <div style={{
          background: '#fffbeb',
          border: '1px solid #fde68a',
          borderRadius: '10px',
          padding: '1rem 1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          color: '#92400e'
        }}>
          <Clock size={22} color="#d97706" />
          <div style={{ flex: 1, fontSize: '0.875rem' }}>
            <strong>Expiring Soon:</strong> Your subscription has only <strong>{usage?.daysRemaining} days</strong> remaining. Upgrade or renew now to avoid service interruption.
          </div>
        </div>
      ) : null}

      {/* SECTION 1: Active Subscription Overview Card */}
      <div className="card" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <span className="badge badge-primary" style={{ fontSize: '0.875rem', padding: '0.35rem 0.75rem', fontWeight: '700' }}>
                {subscription?.planName || 'Active Plan'}
              </span>
              <span className={`badge ${subscription?.status === 'ACTIVE' && !isExpired ? 'badge-success' : 'badge-danger'}`} style={{ fontWeight: '700' }}>
                {isExpired ? 'EXPIRED' : subscription?.status || 'ACTIVE'}
              </span>
              <span className="badge badge-slate" style={{ fontSize: '0.75rem' }}>
                Unlimited Leads Guaranteed
              </span>
            </div>
            <h3 style={{ fontSize: '1.625rem', fontWeight: '800', color: 'var(--text-main)', margin: '0.25rem 0' }}>
              {subscription?.planName} Plan
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>
              Full access to DigiCRM sales pipeline, team telecaller seat management, and analytics.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '2.25rem', fontWeight: '900', color: isExpired ? 'var(--danger)' : 'var(--primary)', lineHeight: 1 }}>
                {usage?.daysRemaining || 0}
              </div>
              <div style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Days Remaining
              </div>
            </div>

            <button
              className="btn btn-secondary"
              onClick={() => {
                // Open Plan Details Modal with current plan
                setViewPlanModal({
                  name: subscription?.planName,
                  code: subscription?.planCode,
                  price: subscription?.price || 0,
                  mrp: subscription?.plan?.mrp || subscription?.mrp || 0,
                  billingCycle: subscription?.plan?.billingCycle || (subscription?.durationDays >= 365 ? 'YEARLY' : 'MONTHLY'),
                  durationDays: subscription?.durationDays || 30,
                  maxUsers: usage?.maxUsers,
                  features: subscription?.features || [
                    'Dynamic Pipeline Stages & Workflows',
                    'Direct WhatsApp, Call & Email Contact',
                    'Follow-Up History & Telecaller Logs',
                    'Excel / CSV Lead Import & Export',
                    'Company Branding & Profile Customization'
                  ],
                  description: 'Current active plan for your organization with full telecaller management and pipeline tracking.',
                  isCurrent: true,
                  startDate: subscription?.startDate,
                  endDate: subscription?.endDate
                });
              }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: '700' }}
            >
              <Eye size={16} />
              <span>View Plan Details</span>
            </button>
          </div>
        </div>

        {/* Validity Range */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
          gap: '0.85rem',
          background: 'var(--bg-main)',
          padding: '1rem 1.25rem',
          borderRadius: '10px',
          marginBottom: '1.5rem',
          fontSize: '0.875rem'
        }}>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Start Date: </span>
            <strong style={{ color: 'var(--text-main)' }}>{new Date(subscription?.startDate).toLocaleDateString()}</strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Valid Until: </span>
            <strong style={{ color: 'var(--text-main)' }}>{new Date(subscription?.endDate).toLocaleDateString()}</strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Billing Cycle: </span>
            <strong style={{ color: 'var(--text-main)' }}>{subscription?.durationDays || 30} Days</strong>
          </div>
        </div>

        {/* Quota Progress Meters */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '1rem' }}>
          {/* User Seats Meter */}
          <div style={{
            background: 'var(--bg-main)',
            borderRadius: '10px',
            padding: '1.25rem',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontWeight: '700', color: 'var(--text-main)' }}>
                <Users size={18} color="var(--primary)" />
                Team Member Seats
              </span>
              <span style={{ fontWeight: '700' }}>
                {usage?.usersCount} / {usage?.maxUsers} ({usage?.usersPercentage}%)
              </span>
            </div>
            <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden', marginBottom: '0.5rem' }}>
              <div style={{
                height: '100%',
                width: `${Math.min(usage?.usersPercentage || 0, 100)}%`,
                background: usage?.usersPercentage > 85 ? 'var(--danger)' : 'var(--primary)',
                borderRadius: '9999px',
                transition: 'width 0.3s ease'
              }} />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {usage?.maxUsers - usage?.usersCount > 0
                ? `${usage?.maxUsers - usage?.usersCount} seats available for new sales agents / telecallers.`
                : 'Quota reached. Upgrade plan to add more team members.'}
            </div>
          </div>

          {/* Client Leads - Unlimited Indicator */}
          <div style={{
            background: 'var(--bg-main)',
            borderRadius: '10px',
            padding: '1.25rem',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                background: '#ecfdf5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Target size={22} color="var(--success)" />
              </div>
              <div>
                <div style={{ fontWeight: '700', fontSize: '0.9375rem', color: 'var(--text-main)' }}>Client Leads Quota</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Total <strong>{usage?.leadsCount || 0}</strong> client leads captured
                </div>
              </div>
            </div>
            <span className="badge badge-success" style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem', fontWeight: '800' }}>
              Unlimited Leads
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 1.5: UPI AutoPay Recurring Mandate */}
      <div className="card" style={{ padding: '1.25rem 1.5rem', marginBottom: '2rem', borderLeft: '4px solid #4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <strong style={{ fontSize: '1.05rem', color: 'var(--text-main)' }}>UPI AutoPay (Auto-Renewal)</strong>
            <span className={`badge ${subscription?.tenantId?.isAutoPayEnabled ? 'badge-success' : 'badge-slate'}`}>
              {subscription?.tenantId?.autoPayStatus === 'ACTIVE' ? 'ACTIVE' : subscription?.tenantId?.autoPayStatus === 'PAYMENT_FAILED' ? 'PAYMENT FAILED' : 'OFF'}
            </span>
          </div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            {subscription?.tenantId?.isAutoPayEnabled
              ? `Auto-renewal active (${subscription.tenantId.autoPayCycle} • ₹${subscription.tenantId.autoPayAmount})`
              : 'Enable UPI AutoPay so your paid plan renews automatically without interruption.'}
          </div>
        </div>

        <div>
          {subscription?.tenantId?.isAutoPayEnabled ? (
            <button type="button" className="btn btn-secondary btn-sm" disabled={autoPayLoading} onClick={handleCancelAutoPay} style={{ color: 'var(--danger)' }}>
              {autoPayLoading ? 'Cancelling...' : 'Cancel AutoPay'}
            </button>
          ) : (
            <button type="button" className="btn btn-primary btn-sm" disabled={autoPayLoading} onClick={handleEnableAutoPay}>
              {autoPayLoading ? 'Opening...' : 'Enable UPI AutoPay'}
            </button>
          )}
        </div>
      </div>

      {/* SECTION 2: Explore Other Available Subscription Plans */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={20} color="var(--primary)" />
              <span>Explore Other Available Plans</span>
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>
              Compare tier specifications, team seats, and features. Upgrade anytime to scale your team.
            </p>
          </div>

          {/* Billing Cycle Tabs Filter */}
          <div className="tabs" style={{ margin: 0 }}>
            <button
              className={`tab-btn ${cycleFilter === 'ALL' ? 'active' : ''}`}
              onClick={() => setCycleFilter('ALL')}
            >
              All Plans
            </button>
            <button
              className={`tab-btn ${cycleFilter === 'MONTHLY' ? 'active' : ''}`}
              onClick={() => setCycleFilter('MONTHLY')}
            >
              Monthly (30 Days)
            </button>
            <button
              className={`tab-btn ${cycleFilter === 'YEARLY' ? 'active' : ''}`}
              onClick={() => setCycleFilter('YEARLY')}
            >
              Yearly (365 Days)
            </button>
          </div>
        </div>

        {availablePlans.length === 0 ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No other subscription plans currently available. Please contact support for custom enterprise quotas.
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: '1.5rem'
          }}>
            {availablePlans
              .filter((p) => {
                if (cycleFilter === 'ALL') return true;
                if (cycleFilter === 'MONTHLY') return p.billingCycle === 'MONTHLY' || (!p.billingCycle && p.durationDays <= 31);
                if (cycleFilter === 'YEARLY') return p.billingCycle === 'YEARLY' || p.durationDays > 31;
                return true;
              })
              .map((plan) => {
              const isCurrent = plan.code === currentPlanCode || plan.name?.toLowerCase() === subscription?.planName?.toLowerCase();
              const discountPct = plan.mrp && plan.mrp > plan.price ? Math.round(((plan.mrp - plan.price) / plan.mrp) * 100) : 0;
              const cycleBadge = plan.billingCycle || (plan.durationDays >= 365 ? 'YEARLY' : 'MONTHLY');

              return (
                <div
                  key={plan._id}
                  className="card"
                  style={{
                    padding: '1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative',
                    border: isCurrent ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                    boxShadow: isCurrent ? '0 10px 25px -5px rgba(79, 70, 229, 0.15)' : 'none'
                  }}
                >
                  {isCurrent && (
                    <div style={{
                      position: 'absolute',
                      top: '-12px',
                      right: '1.5rem',
                      background: 'var(--primary)',
                      color: '#ffffff',
                      fontSize: '0.6875rem',
                      fontWeight: '800',
                      padding: '0.25rem 0.65rem',
                      borderRadius: '9999px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      Current Active Plan
                    </div>
                  )}

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                      <div>
                        <h4 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
                          {plan.name}
                        </h4>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                          Code: {plan.code}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        <span className="badge badge-info" style={{ fontSize: '0.6875rem', fontWeight: '800' }}>
                          {cycleBadge}
                        </span>
                        <span className="badge badge-success" style={{ fontSize: '0.6875rem', fontWeight: '700' }}>
                          Unlimited Leads
                        </span>
                      </div>
                    </div>

                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', minHeight: '38px', marginBottom: '1.25rem' }}>
                      {plan.description || 'Comprehensive CRM package tailored for growing sales teams.'}
                    </p>

                    {/* Price Header with MRP and Discount */}
                    <div style={{
                      background: 'var(--bg-main)',
                      padding: '1rem',
                      borderRadius: '8px',
                      marginBottom: '1.25rem'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '1.75rem', fontWeight: '900', color: 'var(--text-main)' }}>
                          ₹{plan.price?.toLocaleString('en-IN')}
                        </span>
                        {plan.mrp && plan.mrp > plan.price && (
                          <span style={{ fontSize: '1rem', textDecoration: 'line-through', color: '#94a3b8' }}>
                            ₹{plan.mrp.toLocaleString('en-IN')}
                          </span>
                        )}
                        <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                          / {plan.durationDays} Days
                        </span>
                      </div>
                      {discountPct > 0 && (
                        <div style={{ marginTop: '0.4rem' }}>
                          <span className="badge badge-success" style={{ fontSize: '0.7rem', fontWeight: '800' }}>
                            🔥 {discountPct}% SPECIAL DISCOUNT
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Specifications List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                        <Users size={16} color="var(--primary)" />
                        <span><strong>{plan.maxUsers}</strong> Team Members (CRM Users)</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                        <Target size={16} color="var(--success)" />
                        <span><strong>Unlimited</strong> Client Leads storage</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                        <ShieldCheck size={16} color="#0284c7" />
                        <span>Dynamic Pipeline Stages & Follow-ups</span>
                      </div>
                    </div>

                    {/* Features Preview */}
                    {plan.features?.length > 0 && (
                      <div style={{
                        borderTop: '1px solid #f1f5f9',
                        paddingTop: '1rem',
                        marginBottom: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.45rem'
                      }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                          Included Features
                        </div>
                        {plan.features.slice(0, 3).map((feat, idx) => (
                          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8125rem', color: 'var(--text-main)' }}>
                            <Check size={14} color="#16a34a" />
                            <span>{feat}</span>
                          </div>
                        ))}
                        {plan.features.length > 3 && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '600' }}>
                            + {plan.features.length - 3} more features
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setViewPlanModal({ ...plan, isCurrent })}
                      style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}
                    >
                      <Eye size={14} />
                      <span>Details</span>
                    </button>

                    {isCurrent ? (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled
                        style={{ flex: 1, cursor: 'default', background: '#ecfdf5', color: '#16a34a', borderColor: '#bbf7d0', fontWeight: '700' }}
                      >
                        Active
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={payingPlanId === plan._id}
                        onClick={() => handlePayWithRazorpay(plan)}
                        style={{ flex: 1.4, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}
                      >
                        <CreditCard size={14} />
                        <span>{payingPlanId === plan._id ? 'Opening...' : 'Pay & Upgrade'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL 1: View Plan Details Modal */}
      <Modal
        isOpen={!!viewPlanModal}
        onClose={() => setViewPlanModal(null)}
        title={viewPlanModal?.name ? `${viewPlanModal.name} Plan Details` : 'Plan Details'}
      >
        {viewPlanModal && (
          <div>
            <div style={{
              background: 'var(--bg-main)',
              borderRadius: '10px',
              padding: '1.25rem',
              marginBottom: '1.25rem',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div>
                  <h4 style={{ fontSize: '1.375rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
                    {viewPlanModal.name} Tier
                  </h4>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                    Code: <code>{viewPlanModal.code}</code>
                  </div>
                </div>
                {viewPlanModal.isCurrent ? (
                  <span className="badge badge-success" style={{ fontWeight: '700' }}>
                    Currently Active
                  </span>
                ) : (
                  <span className="badge badge-primary" style={{ fontWeight: '700' }}>
                    Available Plan
                  </span>
                )}
              </div>

              <div style={{ fontSize: '0.875rem', color: 'var(--text-main)', marginTop: '0.5rem' }}>
                {viewPlanModal.description}
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '1.875rem', fontWeight: '900', color: 'var(--primary)' }}>
                  ₹{viewPlanModal.price?.toLocaleString('en-IN')}
                </span>
                {viewPlanModal.mrp && viewPlanModal.mrp > viewPlanModal.price && (
                  <span style={{ fontSize: '1.125rem', textDecoration: 'line-through', color: '#94a3b8' }}>
                    ₹{viewPlanModal.mrp.toLocaleString('en-IN')}
                  </span>
                )}
                {viewPlanModal.mrp && viewPlanModal.mrp > viewPlanModal.price && (
                  <span className="badge badge-success" style={{ fontWeight: '800' }}>
                    {Math.round(((viewPlanModal.mrp - viewPlanModal.price) / viewPlanModal.mrp) * 100)}% OFF
                  </span>
                )}
                <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  / {viewPlanModal.durationDays} Days ({viewPlanModal.billingCycle || 'Standard'})
                </span>
              </div>
            </div>

            {/* Quota Highlights */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
              marginBottom: '1.25rem'
            }}>
              <div style={{
                background: '#eff6ff',
                padding: '1rem',
                borderRadius: '8px',
                border: '1px solid #bfdbfe'
              }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#1e40af', textTransform: 'uppercase' }}>
                  Team Seats
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1e3a8a', marginTop: '0.25rem' }}>
                  {viewPlanModal.maxUsers} Users
                </div>
                <div style={{ fontSize: '0.75rem', color: '#3b82f6', marginTop: '0.15rem' }}>
                  Telecallers & Agents
                </div>
              </div>

              <div style={{
                background: '#ecfdf5',
                padding: '1rem',
                borderRadius: '8px',
                border: '1px solid #a7f3d0'
              }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#065f46', textTransform: 'uppercase' }}>
                  Client Leads
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#047857', marginTop: '0.25rem' }}>
                  Unlimited
                </div>
                <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '0.15rem' }}>
                  No lead limits applied
                </div>
              </div>
            </div>

            {/* If Current Plan: Show Validity */}
            {viewPlanModal.isCurrent && viewPlanModal.startDate && (
              <div style={{
                background: '#f8fafc',
                padding: '0.875rem 1rem',
                borderRadius: '8px',
                marginBottom: '1.25rem',
                fontSize: '0.8125rem',
                display: 'flex',
                justifyContent: 'space-between',
                border: '1px solid #e2e8f0'
              }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Activated on: </span>
                  <strong>{new Date(viewPlanModal.startDate).toLocaleDateString()}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Expires on: </span>
                  <strong>{new Date(viewPlanModal.endDate).toLocaleDateString()}</strong>
                </div>
              </div>
            )}

            {/* Included Features Checklist */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '0.875rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '0.75rem' }}>
                All Included Features & Services:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {(viewPlanModal.features?.length > 0 ? viewPlanModal.features : [
                  'Unlimited Client Leads Management',
                  'Dynamic Custom Lead Pipeline Stages & Badges',
                  'One-Click WhatsApp, Direct Phone Call & Email Integration',
                  'Multi-Agent Follow-Up History & Discussion Notes',
                  'Excel / CSV Lead Import & Sample Format Download',
                  'Dedicated In-App Support Ticket Helpdesk',
                  'Company Branding & Custom Profile Settings'
                ]).map((feat, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-main)' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Check size={12} color="#16a34a" />
                    </div>
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setViewPlanModal(null)}
              >
                Close
              </button>

              {!viewPlanModal.isCurrent && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const plan = viewPlanModal;
                    setViewPlanModal(null);
                    setUpgradePlanModal(plan);
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <ArrowUpRight size={16} />
                  <span>Request Upgrade</span>
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL 2: Request Plan Upgrade Modal */}
      <Modal
        isOpen={!!upgradePlanModal}
        onClose={() => setUpgradePlanModal(null)}
        title={upgradePlanModal?.name ? `Upgrade to ${upgradePlanModal.name} Plan` : 'Request Plan Upgrade'}
      >
        {upgradePlanModal && (
          <form onSubmit={handleRequestUpgrade}>
            <div style={{
              background: 'var(--bg-main)',
              borderRadius: '8px',
              padding: '1rem',
              marginBottom: '1.25rem',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <strong style={{ fontSize: '1.125rem', color: 'var(--text-main)' }}>
                      {upgradePlanModal.name} Plan
                    </strong>
                    <span className="badge badge-info" style={{ fontSize: '0.6875rem', fontWeight: '800' }}>
                      {upgradePlanModal.billingCycle || (upgradePlanModal.durationDays >= 365 ? 'YEARLY' : 'MONTHLY')}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    Includes {upgradePlanModal.maxUsers} CRM User Seats & Unlimited Leads
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem' }}>
                    <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--primary)' }}>
                      ₹{upgradePlanModal.price?.toLocaleString('en-IN')}
                    </span>
                    {upgradePlanModal.mrp && upgradePlanModal.mrp > upgradePlanModal.price && (
                      <span style={{ fontSize: '0.875rem', textDecoration: 'line-through', color: '#94a3b8' }}>
                        ₹{upgradePlanModal.mrp.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                  {upgradePlanModal.mrp && upgradePlanModal.mrp > upgradePlanModal.price && (
                    <span className="badge badge-success" style={{ fontSize: '0.65rem', fontWeight: '800' }}>
                      {Math.round(((upgradePlanModal.mrp - upgradePlanModal.price) / upgradePlanModal.mrp) * 100)}% OFF
                    </span>
                  )}
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Submitting an upgrade request generates a high-priority ticket for the platform billing team to switch your account and activate your new quota immediately.
            </p>

            <div className="form-group">
              <label className="form-label">Additional Requirements or Notes (Optional)</label>
              <textarea
                className="form-textarea"
                rows={3}
                placeholder="e.g. Please activate 5 extra sales seats immediately and send the invoice to accounts@ourcompany.com"
                value={upgradeNotes}
                onChange={(e) => setUpgradeNotes(e.target.value)}
              />
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              marginTop: '1.5rem',
              flexWrap: 'wrap'
            }}>
              <a
                href={getWhatsAppUpgradeLink(upgradePlanModal.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#16a34a' }}
              >
                <MessageCircle size={16} />
                <span>Instant WhatsApp Upgrade</span>
              </a>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setUpgradePlanModal(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submittingUpgrade}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: '700' }}
                >
                  <ArrowUpRight size={16} />
                  <span>{submittingUpgrade ? 'Submitting...' : 'Submit Upgrade Request'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default MySubscription;
