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
  Sparkles,
  Smartphone,
  TrendingUp,
  Users,
  Layers,
  Clock,
  IndianRupee,
  XCircle
} from 'lucide-react';

const LandingPage = () => {
  const [plans, setPlans] = useState([]);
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
    companyName: ''
  });

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const res = await api.get('/public/plans');
        setPlans(res.data?.data?.plans || []);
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
            alert(verifyRes.data?.message || 'Payment successful! Our team will contact you with your CRM login credentials.');
            setBuyPlanModal(null);
            setBuyForm({ name: '', phone: '', email: '', companyName: '' });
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

  const contactNumber = '9198483820';
  const waLink = `https://wa.me/91${contactNumber}?text=${encodeURIComponent('Hello DigiCRM Team, I want to book a free live demo of your CRM.')}`;
  const telLink = `tel:+91${contactNumber}`;

  const coreFeatures = [
    {
      icon: <Smartphone size={24} color="#2563eb" />,
      bg: '#dbeafe',
      title: 'Super Easy to Use (Zero Training)',
      desc: 'Built for Indian business owners and telecallers. If you can use WhatsApp, you can use DigiCRM in 5 minutes.'
    },
    {
      icon: <BarChart3 size={24} color="#4f46e5" />,
      bg: '#e0e7ff',
      title: 'Easy Data Visualization',
      desc: 'Understand your entire business in one glance with live Highcharts: Pipeline Donut, Monthly Trends & Agent Graphs.'
    },
    {
      icon: <Users size={24} color="#10b981" />,
      bg: '#d1fae5',
      title: 'Employee Work Reports & Targets',
      desc: 'Get monthly & date-range employee work reports, daily call targets, conversion counts, and revenue received.'
    },
    {
      icon: <PhoneCall size={24} color="#0284c7" />,
      bg: '#e0f2fe',
      title: '1-Tap Call & WhatsApp',
      desc: 'No need to save client numbers in your phone. Tap Call or WhatsApp directly from any lead card.'
    },
    {
      icon: <FileSpreadsheet size={24} color="#16a34a" />,
      bg: '#dcfce7',
      title: '10,000+ Bulk Excel Import',
      desc: 'Upload 10,000+ leads from Excel in seconds. Only Mobile Number is mandatory—assign directly to employees.'
    },
    {
      icon: <Layers size={24} color="#8b5cf6" />,
      bg: '#ede9fe',
      title: 'Lead Groups & Bulk Assign',
      desc: 'Organize leads into groups (e.g. Facebook Ads, Indiamart, Expo) and assign an entire group in 1 click.'
    },
    {
      icon: <BellRing size={24} color="#f59e0b" />,
      bg: '#fef3c7',
      title: 'Follow-Up Reminders & Push Alerts',
      desc: 'Automatic reminders for today’s callbacks so your team never forgets a hot lead.'
    },
    {
      icon: <IndianRupee size={24} color="#0d9488" />,
      bg: '#ccfbf1',
      title: 'Won Lead Revenue Tracking',
      desc: 'Track exact payment/revenue received on every Closed Won deal—visible only to the Admin.'
    },
    {
      icon: <ShieldCheck size={24} color="#ef4444" />,
      bg: '#fee2e2',
      title: '100% Secure & Made in India 🇮🇳',
      desc: 'Strict multi-tenant data isolation so your company leads and customer data stay completely private.'
    }
  ];

  const steps = [
    {
      num: '01',
      title: 'Upload or Add Leads',
      desc: 'Import 10,000+ leads from Excel (only Mobile Number needed) or add leads manually with a Lead Group.'
    },
    {
      num: '02',
      title: 'Assign to Your Team',
      desc: 'Assign leads individually or by Lead Group to your telecallers and set their Daily Call & Monthly Targets.'
    },
    {
      num: '03',
      title: 'Track Calls, Follow-ups & Revenue',
      desc: 'Employees call/WhatsApp in 1 tap, log follow-ups, and Admin tracks live charts, work reports, and Won revenue.'
    }
  ];

  const industries = [
    'Real Estate & Builders',
    'Education & Coaching Institutes',
    'Solar & Renewable Energy',
    'Digital Marketing Agencies',
    'Insurance & Financial Advisors',
    'Travel & Visa Consultants',
    'B2B Wholesale & Manufacturing',
    'Healthcare & Clinics',
    '& Many More...'
  ];

  const faqs = [
    {
      q: 'Kya DigiCRM phone par chalega?',
      a: 'Haan! DigiCRM mobile-first design par bana hai. Aapke telecallers aur aap apne smartphone se hi 1-Tap Call, WhatsApp, Follow-ups aur Reports dekh sakte hain.'
    },
    {
      q: 'Excel se ek saath kitni leads upload kar sakte hain?',
      a: 'Aap ek baar me 10,000+ leads Excel se upload kar sakte hain. Sirf Mobile Number mandatory hai, aur upload ke time hi aap Employee aur Lead Group select kar sakte hain.'
    },
    {
      q: 'Kya employee mera sara data download ya delete kar sakta hai?',
      a: 'Nahi! Employee ko sirf wahi leads dikhti hain jo Admin ne unhe assign ki hain. Excel Export aur Won Revenue edit sirf Admin ke paas hota hai.'
    },
    {
      q: 'Setup karne me kitna time lagta hai?',
      a: 'Sirf 5 minute! Plan purchase karte hi aapka CRM account turant active ho jata hai.'
    }
  ];

  const filteredPlans = plans.filter((p) => {
    if (cycleFilter === 'MONTHLY') return p.billingCycle === 'MONTHLY' || (!p.billingCycle && (p.durationDays || 30) <= 31);
    return p.billingCycle === 'YEARLY' || (p.durationDays || 30) > 31;
  });

  const displayPlans = filteredPlans.length > 0 ? filteredPlans : plans;

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff', color: '#0f172a', fontFamily: 'inherit' }}>
      {/* Top Navbar */}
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
              D
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'nowrap' }}>
              <span style={{ fontWeight: '900', fontSize: '1.125rem', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
                Digi<span style={{ color: '#2563eb' }}>CRM</span>
              </span>
              <span className="landing-nav-links" style={{
                fontSize: '0.6875rem',
                fontWeight: '800',
                background: '#fff7ed',
                color: '#ea580c',
                border: '1px solid #fed7aa',
                padding: '0.15rem 0.5rem',
                borderRadius: '999px',
                whiteSpace: 'nowrap'
              }}>
                🇮🇳 Made in India
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="landing-nav-links" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <a href="#features" style={{ fontSize: '0.875rem', fontWeight: '600', color: '#475569', textDecoration: 'none' }}>Features</a>
              <a href="#how-it-works" style={{ fontSize: '0.875rem', fontWeight: '600', color: '#475569', textDecoration: 'none' }}>How It Works</a>
              <a href="#pricing" style={{ fontSize: '0.875rem', fontWeight: '600', color: '#475569', textDecoration: 'none' }}>Pricing</a>
            </div>
            <button
              type="button"
              onClick={() => setIsDemoOpen(true)}
              className="btn btn-primary btn-sm"
              style={{
                padding: '0.45rem 0.95rem',
                borderRadius: '999px',
                fontWeight: '800',
                background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
                border: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              Book Free Demo
            </button>
          </div>
        </div>
      </header>

      {/* 1. Hero Section with Inline Demo Form */}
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
              Stop losing leads in messy Excel sheets! Upload 10,000+ leads, track daily telecaller work reports, get visual charts, and follow up in 1-Tap.
            </p>

            <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.875rem', fontWeight: '700', color: '#e2e8f0' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} color="#10b981" /> Unlimited Leads
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} color="#10b981" /> Easy Data Visualization
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} color="#10b981" /> Employee Work Reports
              </span>
            </div>
          </div>

          {/* Inline Quick Demo Form + Direct Call & WhatsApp CTAs */}
          <div style={{
            background: '#ffffff',
            color: '#0f172a',
            borderRadius: '20px',
            padding: '1.75rem',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45)'
          }}>
            <div style={{ marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.6875rem', fontWeight: '800', textTransform: 'uppercase', color: '#2563eb', letterSpacing: '0.05em' }}>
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

      {/* 2. Stats Trust Strip */}
      <section style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '2rem 1.25rem' }}>
        <div style={{
          maxWidth: '1180px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
          gap: '1rem',
          textAlign: 'center'
        }}>
          {[
            { val: '100+', lbl: 'Indian Businesses Trust Us' },
            { val: '10,000+', lbl: 'Leads Imported in Seconds' },
            { val: '40%', lbl: 'Higher Follow-Up Conversions' },
            { val: '5 Mins', lbl: 'Quick Onboarding Setup' }
          ].map((s, i) => (
            <div key={i} style={{ padding: '0.75rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: '900', color: '#2563eb' }}>{s.val}</div>
              <div style={{ fontSize: '0.8125rem', fontWeight: '600', color: '#475569' }}>{s.lbl}</div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '2.25rem' }}>
          <button
            type="button"
            onClick={() => setIsDemoOpen(true)}
            className="btn btn-primary"
            style={{
              padding: '0.8rem 1.75rem',
              borderRadius: '999px',
              fontWeight: '800',
              background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
              border: 'none'
            }}
          >
            <span>Book a Free Live Demo</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </section>

      {/* 3. Detailed Technical & Non-Technical Features */}
      <section id="features" style={{ maxWidth: '1180px', margin: '0 auto', padding: '4rem 1.25rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Complete CRM Capabilities
          </span>
          <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.25rem)', fontWeight: '900', margin: '0.35rem 0 0.5rem' }}>
            Technical &amp; Business Features Explained Simply
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto' }}>
            Whether you are tech-savvy or a first-time CRM user, DigiCRM makes lead management, data visualization, and team tracking effortless.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '1.25rem'
        }}>
          {coreFeatures.map((f, idx) => (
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

        <div style={{ textAlign: 'center', marginTop: '2.25rem' }}>
          <button
            type="button"
            onClick={() => setIsDemoOpen(true)}
            className="btn btn-primary"
            style={{
              padding: '0.8rem 1.75rem',
              borderRadius: '999px',
              fontWeight: '800',
              background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
              border: 'none'
            }}
          >
            <span>Book a Free Live Demo</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </section>

      {/* 4. How It Works (3 Simple Steps) */}
      <section id="how-it-works" style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', padding: '4rem 1.25rem' }}>
        <div style={{ maxWidth: '1180px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)', fontWeight: '900', marginBottom: '0.5rem' }}>
              How DigiCRM Works in 3 Easy Steps
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              From Excel upload to closed deal — everything happens in one clean workflow.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
            gap: '1.5rem'
          }}>
            {steps.map((st, i) => (
              <div key={i} className="card" style={{ padding: '1.75rem', background: '#ffffff', position: 'relative' }}>
                <div style={{ fontSize: '2.25rem', fontWeight: '900', color: '#dbeafe', marginBottom: '0.5rem' }}>
                  {st.num}
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '0.5rem' }}>{st.title}</h3>
                <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0, lineHeight: 1.6 }}>{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Excel vs DigiCRM Comparison */}
      <section style={{ maxWidth: '1000px', margin: '0 auto', padding: '4rem 1.25rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2.1rem)', fontWeight: '900', marginBottom: '0.4rem' }}>
            Why Switch From Excel / Notebooks to DigiCRM?
          </h2>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '1.5rem'
        }}>
          <div className="card" style={{ padding: '1.75rem', border: '1px solid #fecaca', background: '#fef2f2' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#991b1b', marginBottom: '1rem' }}>
              Manual Excel &amp; WhatsApp
            </h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.875rem', color: '#7f1d1d' }}>
              {[
                'Leads get lost or forgotten',
                'No daily employee work report',
                'Manual number typing for every call',
                'No follow-up reminders or history',
                'No live revenue or target tracking'
              ].map((item, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <XCircle size={16} color="#dc2626" style={{ flexShrink: 0 }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card" style={{ padding: '1.75rem', border: '2px solid #2563eb', background: '#eff6ff' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#1e3a8a', marginBottom: '1rem' }}>
              DigiCRM (Smart &amp; Automated)
            </h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.875rem', color: '#1e3a8a', fontWeight: '600' }}>
              {[
                '10,000+ leads organized in Lead Groups',
                'Monthly & Date-Range Employee Work Reports',
                '1-Tap Call & WhatsApp from mobile',
                'Automatic Follow-Up Reminders & Push Alerts',
                'Live Highcharts & Won Revenue Tracking'
              ].map((item, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={16} color="#16a34a" style={{ flexShrink: 0 }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '2.25rem' }}>
          <button
            type="button"
            onClick={() => setIsDemoOpen(true)}
            className="btn btn-primary"
            style={{
              padding: '0.8rem 1.75rem',
              borderRadius: '999px',
              fontWeight: '800',
              background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
              border: 'none'
            }}
          >
            <span>Book Free Demo &amp; Switch Today</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </section>

      {/* 6. Industries We Serve */}
      <section style={{ background: '#0f172a', color: '#ffffff', padding: '3.5rem 1.25rem' }}>
        <div style={{ maxWidth: '1180px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', fontWeight: '900', marginBottom: '0.5rem', color: '#ffffff' }}>
            Built for Every Growing Indian Business
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '2rem' }}>
            Trusted by sales &amp; telecalling teams across industries
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem' }}>
            {industries.map((ind, i) => (
              <span key={i} style={{
                padding: '0.55rem 1.1rem',
                borderRadius: '999px',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.16)',
                fontSize: '0.85rem',
                fontWeight: '600',
                color: '#e2e8f0'
              }}>
                {ind}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Dynamic Pricing Section */}
      <section id="pricing" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '4rem 1.25rem' }}>
        <div style={{ maxWidth: '1180px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)', fontWeight: '900', marginBottom: '0.5rem' }}>
              Unbeatable Pricing
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '1.25rem' }}>
              Compare Market Price vs Our Special Offer. Unlimited Leads on every plan!
            </p>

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
                    <button
                      type="button"
                      onClick={() => setIsDemoOpen(true)}
                      style={{
                        width: '100%',
                        background: 'transparent',
                        border: 'none',
                        borderTop: '1px solid #e2e8f0',
                        paddingTop: '0.65rem',
                        color: '#94a3b8',
                        fontSize: '0.8125rem',
                        fontWeight: '600',
                        marginTop: '0.75rem',
                        cursor: 'pointer',
                        textAlign: 'center'
                      }}
                    >
                      or Book a Free Demo
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 8. FAQs */}
      <section style={{ maxWidth: '900px', margin: '0 auto', padding: '4rem 1.25rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', fontWeight: '900', marginBottom: '0.4rem' }}>
            Frequently Asked Questions
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {faqs.map((faq, i) => (
            <div key={i} className="card" style={{ padding: '1.25rem', border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: '800', fontSize: '1rem', color: '#0f172a', marginBottom: '0.35rem' }}>
                {faq.q}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: 1.6 }}>
                {faq.a}
              </div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '2.25rem' }}>
          <button
            type="button"
            onClick={() => setIsDemoOpen(true)}
            className="btn btn-primary"
            style={{
              padding: '0.8rem 1.75rem',
              borderRadius: '999px',
              fontWeight: '800',
              background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
              border: 'none'
            }}
          >
            <span>Book a Free Live Demo</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '2.5rem 1.25rem', textAlign: 'center', color: '#64748b', fontSize: '0.8125rem', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
        <div style={{ fontWeight: '800', color: '#0f172a', marginBottom: '0.25rem' }}>
          DigiCRM — 🇮🇳 Proudly Made in India • Support:{' '}
          <a href={telLink} style={{ color: '#2563eb', textDecoration: 'none' }}>
            +91 {contactNumber}
          </a>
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
          <button
            type="submit"
            disabled={buyingPlan}
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', background: '#2563eb', borderColor: '#2563eb', fontWeight: '800' }}
          >
            {buyingPlan ? 'Opening Razorpay...' : `Pay ₹${Number(buyPlanModal?.price || 0).toLocaleString('en-IN')} Now`}
          </button>
        </form>
      </Modal>

      {/* Book a Free Demo Modal */}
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
        </form>
      </Modal>
    </div>
  );
};

export default LandingPage;
