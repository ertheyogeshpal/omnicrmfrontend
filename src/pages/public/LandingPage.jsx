import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import Modal from '../../components/Modal';
import {
  Target,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  PhoneCall,
  MessageCircle,
  Star,
  Workflow,
  Building2,
  Award,
  Headphones,
  FileSpreadsheet,
  ShieldCheck,
  BellRing,
  Sparkles
} from 'lucide-react';

const LandingPage = () => {
  const [plans, setPlans] = useState([]);
  const [supportContact, setSupportContact] = useState({
    phone: '+91 98765 43210',
    whatsapp: '+91 98765 43210'
  });
  const [cycleFilter, setCycleFilter] = useState('MONTHLY');
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [submittingDemo, setSubmittingDemo] = useState(false);
  const [demoForm, setDemoForm] = useState({ name: '', phone: '' });

  // Direct Website Purchase with Razorpay
  const [buyPlanModal, setBuyPlanModal] = useState(null);
  const [buyingPlan, setBuyingPlan] = useState(false);
  const [buyForm, setBuyForm] = useState({
    name: '',
    phone: '',
    email: '',
    companyName: '',
    password: ''
  });

  const handleDirectPurchase = async (e) => {
    e.preventDefault();
    if (!buyPlanModal?._id) return;
    if (!window.Razorpay) {
      alert('Razorpay SDK failed to load. Please refresh and try again.');
      return;
    }
    try {
      setBuyingPlan(true);
      const res = await api.post('/public/purchase/create-order', {
        planId: buyPlanModal._id,
        ...buyForm
      });
      const { orderId, amount, currency, keyId } = res.data.data;

      const options = {
        key: keyId,
        amount,
        currency,
        name: 'DigiCRM',
        description: `${buyPlanModal.name} Plan`,
        order_id: orderId,
        prefill: {
          name: buyForm.name,
          email: buyForm.email,
          contact: buyForm.phone
        },
        handler: async function (response) {
          try {
            const verifyRes = await api.post('/public/purchase/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              planId: buyPlanModal._id,
              ...buyForm
            });
            alert(`${verifyRes.data?.message}\nYou can now login at /login with ${buyForm.email}`);
            setBuyPlanModal(null);
            setBuyForm({ name: '', phone: '', email: '', companyName: '', password: '' });
          } catch (err) {
            alert(err.response?.data?.message || 'Payment verification failed.');
          }
        },
        theme: { color: '#2563eb' }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        alert(`Payment failed: ${resp.error?.description || 'Please try again.'}`);
      });
      rzp.open();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to initiate payment');
    } finally {
      setBuyingPlan(false);
    }
  };

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const res = await api.get('/public/plans');
        setPlans(res.data?.data?.plans || []);
        if (res.data?.data?.supportContact) {
          setSupportContact(res.data.data.supportContact);
        }
      } catch (err) {
        console.error('Failed to load public plans:', err);
      }
    };
    fetchPublicData();
  }, []);

  const handleDemoSubmit = async (e) => {
    e.preventDefault();
    if (!demoForm.name.trim() || !demoForm.phone.trim()) {
      alert('Please enter your Name and Mobile Number.');
      return;
    }
    try {
      setSubmittingDemo(true);
      const res = await api.post('/public/demo-request', {
        name: demoForm.name.trim(),
        phone: demoForm.phone.trim()
      });
      alert(res.data?.message || 'Demo request submitted! Our team will call you shortly.');
      setIsDemoOpen(false);
      setDemoForm({ name: '', phone: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit demo request. Please try again.');
    } finally {
      setSubmittingDemo(false);
    }
  };

  const contactNumber = '9198483820';
  const waLink = `https://wa.me/91${contactNumber}?text=${encodeURIComponent('Hello DigiCRM Team, I want to book a free live demo of your CRM.')}`;
  const telLink = `tel:+91${contactNumber}`;

  const features = [
    {
      icon: <PhoneCall size={24} color="#2563eb" />,
      bg: '#dbeafe',
      title: '1-Tap Call & WhatsApp',
      desc: 'Telecallers can call or WhatsApp clients directly from their phone in 1 tap without saving numbers.'
    },
    {
      icon: <FileSpreadsheet size={24} color="#10b981" />,
      bg: '#d1fae5',
      title: 'Bulk Excel Import (10,000+ Leads)',
      desc: 'Upload thousands of leads from Excel in seconds and assign them to your sales team.'
    },
    {
      icon: <Target size={24} color="#4f46e5" />,
      bg: '#e0e7ff',
      title: 'Team Targets & Performance',
      desc: 'Set monthly conversion targets for every agent and track live progress on Highcharts.'
    },
    {
      icon: <Workflow size={24} color="#0284c7" />,
      bg: '#e0f2fe',
      title: 'Custom Pipeline Stages',
      desc: 'Create your own stages like Quotation Sent, Site Visit, or Payment Pending.'
    },
    {
      icon: <BellRing size={24} color="#f59e0b" />,
      bg: '#fef3c7',
      title: 'Smart Follow-Up Reminders',
      desc: 'Never miss a client callback with scheduled follow-up dates and complete discussion history.'
    },
    {
      icon: <ShieldCheck size={24} color="#ef4444" />,
      bg: '#fee2e2',
      title: '100% Secure & Made in India',
      desc: 'Multi-tenant data isolation built specifically for Indian businesses and agencies.'
    }
  ];

  const filteredPlans = plans.filter((p) => {
    if (cycleFilter === 'MONTHLY') return p.billingCycle === 'MONTHLY' || (!p.billingCycle && (p.durationDays || 30) <= 31);
    return p.billingCycle === 'YEARLY' || (p.durationDays || 30) > 31;
  });

  const displayPlans = filteredPlans.length > 0 ? filteredPlans : plans;

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff', color: '#0f172a', fontFamily: 'inherit' }}>
      {/* Top Navbar (No Login Button - Pure Ad Landing Page) */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'rgba(255, 255, 255, 0.96)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid #e2e8f0',
        padding: '0.75rem 1.25rem'
      }}>
        <div style={{ maxWidth: '1180px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontWeight: '900',
              fontSize: '1.1rem'
            }}>
              O
            </div>
            <div>
              <span style={{ fontWeight: '900', fontSize: '1.125rem', letterSpacing: '-0.02em' }}>
                Digi<span style={{ color: '#2563eb' }}>CRM</span>
              </span>
              <span style={{
                marginLeft: '0.5rem',
                fontSize: '0.6875rem',
                fontWeight: '800',
                background: '#fff7ed',
                color: '#ea580c',
                border: '1px solid #fed7aa',
                padding: '0.15rem 0.5rem',
                borderRadius: '999px'
              }}>
                🇮🇳 Made in India
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="landing-nav-links" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <a href="#features" style={{ fontSize: '0.875rem', fontWeight: '600', color: '#475569', textDecoration: 'none' }}>Features</a>
              <a href="#pricing" style={{ fontSize: '0.875rem', fontWeight: '600', color: '#475569', textDecoration: 'none' }}>Pricing</a>
            </div>
            <button
              type="button"
              onClick={() => setIsDemoOpen(true)}
              className="btn btn-primary btn-sm"
              style={{
                padding: '0.5rem 1.1rem',
                borderRadius: '999px',
                fontWeight: '800',
                background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
                border: 'none'
              }}
            >
              Book Free Demo
            </button>
          </div>
        </div>
      </header>

      {/* High-Converting Hero Section with Inline Demo Form */}
      <section style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #1e3a8a 100%)',
        color: '#ffffff',
        padding: '3.5rem 1.25rem'
      }}>
        <div style={{
          maxWidth: '1180px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
          gap: '2.5rem',
          alignItems: 'center'
        }}>
          {/* Left Attention-Grabbing Copy */}
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#fde047',
              padding: '0.35rem 0.9rem',
              borderRadius: '999px',
              fontSize: '0.75rem',
              fontWeight: '800',
              marginBottom: '1.15rem'
            }}>
              <Sparkles size={14} />
              <span>🇮🇳 Make in India — Built for Indian Sales Teams</span>
            </div>

            <h1 style={{
              fontSize: 'clamp(2rem, 4.8vw, 3.15rem)',
              fontWeight: '900',
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              color: '#ffffff',
              marginBottom: '1rem'
            }}>
              Double Your Sales Conversions{' '}
              <span style={{ color: '#38bdf8' }}>Right From Your Phone</span>
            </h1>

            <p style={{
              fontSize: '1.02rem',
              color: '#cbd5e1',
              lineHeight: 1.65,
              marginBottom: '1.5rem',
              maxWidth: '520px'
            }}>
              Stop losing leads in Excel sheets! Manage 10,000+ leads, track telecaller targets, and follow up with 1-Tap Call &amp; WhatsApp.
            </p>

            <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.875rem', fontWeight: '700', color: '#e2e8f0' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} color="#10b981" /> Unlimited Leads
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} color="#10b981" /> 1-Tap WhatsApp &amp; Call
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} color="#10b981" /> Setup in 5 Minutes
              </span>
            </div>
          </div>

          {/* Right Inline Quick Demo Form + Direct Call & WhatsApp CTAs */}
          <div style={{
            background: '#ffffff',
            color: '#0f172a',
            borderRadius: '20px',
            padding: '1.75rem',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45)'
          }}>
            <div style={{ marginBottom: '1rem' }}>
              <span style={{
                fontSize: '0.6875rem',
                fontWeight: '800',
                textTransform: 'uppercase',
                color: '#2563eb',
                letterSpacing: '0.05em'
              }}>
                Free Live Demo
              </span>
              <h2 style={{ fontSize: '1.35rem', fontWeight: '900', margin: '0.15rem 0 0.25rem', color: '#0f172a' }}>
                Book Your Free Demo Now
              </h2>
              <p style={{ fontSize: '0.8125rem', color: '#64748b', margin: 0 }}>
                Enter your Name &amp; Mobile — our team will call you back with demo access.
              </p>
            </div>

            <form onSubmit={handleDemoSubmit}>
              <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                <label className="form-label" style={{ fontSize: '0.8125rem' }}>Your Name *</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={demoForm.name}
                  onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label" style={{ fontSize: '0.8125rem' }}>Mobile Number *</label>
                <input
                  type="tel"
                  className="form-input"
                  required
                  placeholder="e.g. 9876543210"
                  value={demoForm.phone}
                  onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
                />
              </div>

              <button
                type="submit"
                disabled={submittingDemo}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '0.8rem',
                  fontSize: '0.95rem',
                  fontWeight: '800',
                  background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
                  border: 'none',
                  marginBottom: '0.85rem'
                }}
              >
                <span>{submittingDemo ? 'Submitting...' : 'Get Free Demo Now'}</span>
                <ArrowRight size={17} />
              </button>
            </form>

            {/* Direct Call & WhatsApp CTAs with Number */}
            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.85rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569', textAlign: 'center', marginBottom: '0.5rem' }}>
                Direct Contact: <strong style={{ color: '#0f172a' }}>+91 {contactNumber}</strong>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <a
                  href={telLink}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    padding: '0.65rem 1rem',
                    borderRadius: '10px',
                    background: '#eff6ff',
                    color: '#1d4ed8',
                    border: '1px solid #bfdbfe',
                    fontWeight: '700',
                    fontSize: '0.875rem',
                    textDecoration: 'none'
                  }}
                >
                  <PhoneCall size={16} />
                  <span>Call Now</span>
                </a>
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    padding: '0.65rem 1rem',
                    borderRadius: '10px',
                    background: '#16a34a',
                    color: '#ffffff',
                    border: '1px solid #15803d',
                    fontWeight: '700',
                    fontSize: '0.875rem',
                    textDecoration: 'none',
                    boxShadow: '0 4px 12px rgba(22, 163, 74, 0.25)'
                  }}
                >
                  <MessageCircle size={16} />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Logical Features Section */}
      <section id="features" style={{ maxWidth: '1180px', margin: '0 auto', padding: '3.5rem 1.25rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Why Businesses Love OmniCRM
          </span>
          <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)', fontWeight: '900', margin: '0.35rem 0 0.5rem' }}>
            Everything You Need to Close More Deals
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.95rem', maxWidth: '560px', margin: '0 auto' }}>
            Practical, high-speed CRM features built for Indian telecalling and sales teams.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '1.25rem'
        }}>
          {features.map((f, idx) => (
            <div key={idx} className="card" style={{ padding: '1.5rem', border: '1px solid #e2e8f0' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: f.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem'
              }}>
                {f.icon}
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '800', marginBottom: '0.4rem' }}>{f.title}</h3>
              <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Dynamic Pricing Section (Market Price vs Our Selling Price) */}
      <section id="pricing" style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', padding: '3.5rem 1.25rem' }}>
        <div style={{ maxWidth: '1180px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)', fontWeight: '900', marginBottom: '0.5rem' }}>
              Unbeatable Indian Pricing
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '1.25rem' }}>
              Compare Market Price vs Our Special Offer. Unlimited Leads on every plan!
            </p>

            {/* Monthly / Yearly Toggle */}
            <div style={{ display: 'inline-flex', background: '#e2e8f0', padding: '0.25rem', borderRadius: '999px', gap: '0.25rem' }}>
              <button
                type="button"
                onClick={() => setCycleFilter('MONTHLY')}
                style={{
                  padding: '0.45rem 1.25rem',
                  borderRadius: '999px',
                  border: 'none',
                  fontWeight: '700',
                  fontSize: '0.8125rem',
                  cursor: 'pointer',
                  background: cycleFilter === 'MONTHLY' ? '#2563eb' : 'transparent',
                  color: cycleFilter === 'MONTHLY' ? '#ffffff' : '#475569'
                }}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setCycleFilter('YEARLY')}
                style={{
                  padding: '0.45rem 1.25rem',
                  borderRadius: '999px',
                  border: 'none',
                  fontWeight: '700',
                  fontSize: '0.8125rem',
                  cursor: 'pointer',
                  background: cycleFilter === 'YEARLY' ? '#2563eb' : 'transparent',
                  color: cycleFilter === 'YEARLY' ? '#ffffff' : '#475569'
                }}
              >
                Yearly (Save More)
              </button>
            </div>
          </div>

          {displayPlans.length === 0 ? (
            <div className="card" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
              Contact us for custom pricing plans tailored to your team size.
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
              gap: '1.5rem'
            }}>
              {displayPlans.map((plan, idx) => {
                const mrp = Number(plan.mrp) || Math.round(Number(plan.price) * 1.5);
                const price = Number(plan.price) || 0;
                const cycleLabel = (plan.billingCycle === 'YEARLY' || (plan.durationDays || 30) > 31) ? 'Year' : 'Month';
                const isPopular = idx === 1 || plan.code?.includes('GROWTH') || plan.code?.includes('PRO');

                return (
                  <div
                    key={plan._id || idx}
                    className="card"
                    style={{
                      padding: '1.75rem',
                      border: isPopular ? '2px solid #2563eb' : '1px solid #e2e8f0',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      background: '#ffffff'
                    }}
                  >
                    {isPopular && (
                      <span style={{
                        position: 'absolute',
                        top: '-12px',
                        right: '1.25rem',
                        background: '#2563eb',
                        color: '#ffffff',
                        fontSize: '0.6875rem',
                        fontWeight: '800',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '999px',
                        textTransform: 'uppercase'
                      }}>
                        Best Value
                      </span>
                    )}

                    <div>
                      <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '0.25rem' }}>{plan.name}</h3>
                      <p style={{ fontSize: '0.8125rem', color: '#64748b', marginBottom: '1rem' }}>
                        {plan.description || `Up to ${plan.maxUsers} Team Members`}
                      </p>

                      {/* Market Price vs Our Bold Selling Price */}
                      <div style={{ marginBottom: '1.25rem' }}>
                        {mrp > price && (
                          <div style={{ fontSize: '0.8125rem', color: '#94a3b8', fontWeight: '600' }}>
                            Market Price:{' '}
                            <span style={{ textDecoration: 'line-through', color: '#ef4444' }}>
                              ₹{mrp.toLocaleString('en-IN')}
                            </span>
                          </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginTop: '0.15rem' }}>
                          <span style={{ fontSize: '2.25rem', fontWeight: '900', color: '#0f172a' }}>
                            ₹{price.toLocaleString('en-IN')}
                          </span>
                          <span style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: '600' }}>
                            / {cycleLabel}
                          </span>
                        </div>
                      </div>

                      <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                        <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#334155', fontWeight: '600' }}>
                          <CheckCircle2 size={15} color="#10b981" /> Up to {plan.maxUsers} Team Members
                        </li>
                        <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#334155', fontWeight: '600' }}>
                          <CheckCircle2 size={15} color="#10b981" /> Unlimited Client Leads
                        </li>
                        {(plan.features || []).slice(0, 4).map((feat, i) => (
                          <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#334155' }}>
                            <CheckCircle2 size={15} color="#10b981" style={{ flexShrink: 0 }} />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => setBuyPlanModal(plan)}
                      className={`btn ${isPopular ? 'btn-primary' : 'btn-secondary'}`}
                      style={{
                        width: '100%',
                        justifyContent: 'center',
                        borderRadius: '999px',
                        fontWeight: '800',
                        ...(isPopular ? { background: '#2563eb', borderColor: '#2563eb' } : {})
                      }}
                    >
                      Buy Now
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '2.5rem 1.25rem', textAlign: 'center', color: '#64748b', fontSize: '0.8125rem', background: '#ffffff' }}>
        <div style={{ fontWeight: '800', color: '#0f172a', marginBottom: '0.25rem' }}>
          DigiCRM — 🇮🇳 Proudly Made in India • Support: +91 {contactNumber}
        </div>
        <div>© {new Date().getFullYear()} DigiCRM. All rights reserved.</div>
      </footer>

      {/* Direct Purchase Modal (Razorpay) */}
      <Modal
        isOpen={!!buyPlanModal}
        onClose={() => setBuyPlanModal(null)}
        title={buyPlanModal ? `Buy ${buyPlanModal.name} Plan (₹${Number(buyPlanModal.price).toLocaleString('en-IN')})` : 'Purchase Plan'}
      >
        <form onSubmit={handleDirectPurchase}>
          <div className="form-group">
            <label className="form-label">Your Name *</label>
            <input
              type="text"
              className="form-input"
              required
              placeholder="e.g. Rahul Sharma"
              value={buyForm.name}
              onChange={(e) => setBuyForm({ ...buyForm, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Company / Business Name *</label>
            <input
              type="text"
              className="form-input"
              required
              placeholder="e.g. Apex Technologies"
              value={buyForm.companyName}
              onChange={(e) => setBuyForm({ ...buyForm, companyName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Mobile Number *</label>
            <input
              type="tel"
              className="form-input"
              required
              placeholder="e.g. 9876543210"
              value={buyForm.phone}
              onChange={(e) => setBuyForm({ ...buyForm, phone: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address (For Login) *</label>
            <input
              type="email"
              className="form-input"
              required
              placeholder="e.g. rahul@company.com"
              value={buyForm.email}
              onChange={(e) => setBuyForm({ ...buyForm, email: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Create Password *</label>
            <input
              type="password"
              className="form-input"
              required
              minLength={6}
              placeholder="Min 6 characters"
              value={buyForm.password}
              onChange={(e) => setBuyForm({ ...buyForm, password: e.target.value })}
            />
          </div>
          <button
            type="submit"
            disabled={buyingPlan}
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', background: '#2563eb', borderColor: '#2563eb', fontWeight: '800' }}
          >
            {buyingPlan ? 'Opening Razorpay...' : `Pay ₹${Number(buyPlanModal?.price || 0).toLocaleString('en-IN')} & Activate Now`}
          </button>
        </form>
      </Modal>

      {/* Book a Free Demo Modal (Name & Mobile Only + Direct Call/WhatsApp CTAs) */}
      <Modal
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        title="Book a Free Live Demo"
      >
        <form onSubmit={handleDemoSubmit}>
          <div className="form-group">
            <label className="form-label">Your Name *</label>
            <input
              type="text"
              className="form-input"
              required
              placeholder="e.g. Rahul Sharma"
              value={demoForm.name}
              onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mobile Number *</label>
            <input
              type="tel"
              className="form-input"
              required
              placeholder="e.g. 9876543210"
              value={demoForm.phone}
              onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submittingDemo}
            style={{ width: '100%', justifyContent: 'center', background: '#2563eb', borderColor: '#2563eb', fontWeight: '800', marginBottom: '0.85rem' }}
          >
            {submittingDemo ? 'Submitting...' : 'Request Free Demo'}
          </button>

          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.85rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748b', textAlign: 'center', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
              Direct Contact
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <a
                href={telLink}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  padding: '0.65rem 1rem',
                  borderRadius: '10px',
                  background: '#eff6ff',
                  color: '#1d4ed8',
                  border: '1px solid #bfdbfe',
                  fontWeight: '700',
                  fontSize: '0.875rem',
                  textDecoration: 'none'
                }}
              >
                <PhoneCall size={16} />
                <span>Call Now</span>
              </a>
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  padding: '0.65rem 1rem',
                  borderRadius: '10px',
                  background: '#16a34a',
                  color: '#ffffff',
                  border: '1px solid #15803d',
                  fontWeight: '700',
                  fontSize: '0.875rem',
                  textDecoration: 'none',
                  boxShadow: '0 4px 12px rgba(22, 163, 74, 0.25)'
                }}
              >
                <MessageCircle size={16} />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LandingPage;
